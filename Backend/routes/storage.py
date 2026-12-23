import re

import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field


def _to_camel(snake: str) -> str:
    parts = snake.split("_")
    return parts[0] + "".join(w.capitalize() for w in parts[1:])


class SupabaseSetupRequest(BaseModel):
    model_config = ConfigDict(alias_generator=_to_camel, populate_by_name=True)

    project_url_or_ref: str
    access_token: str
    table_name: str = Field(default="mom_history")


router = APIRouter(prefix="/storage", tags=["Storage"])


def _extract_project_ref(url_or_ref: str) -> str:
    """Extract and strictly validate a Supabase project reference ID."""
    cleaned = url_or_ref.strip().rstrip("/")
    match = re.search(r"https?://([a-z0-9-]+)\.supabase\.co", cleaned, flags=re.IGNORECASE)
    ref = match.group(1).lower() if match else cleaned.lower()
    if not re.fullmatch(r"[a-z0-9]{10,40}", ref):
        raise HTTPException(
            status_code=400,
            detail="Invalid Supabase Project URL or ref. Expected format: https://<project-ref>.supabase.co",
        )
    return ref


@router.post("/supabase/setup")
async def setup_supabase_table(request: SupabaseSetupRequest) -> dict[str, str]:
    """
    One-time table & RLS policy bootstrap using the user's Supabase Personal Access Token (sbp_...).
    The token is used strictly for this single Management API call and never logged or stored.
    """
    token = request.access_token.strip()
    if not token:
        raise HTTPException(
            status_code=400,
            detail="Supabase Personal Access Token (sbp_...) is required.",
        )

    project_ref = _extract_project_ref(request.project_url_or_ref)
    table_name = request.table_name.strip() or "mom_history"
    if not re.fullmatch(r"[a-zA-Z_][a-zA-Z0-9_]{0,62}", table_name):
        raise HTTPException(
            status_code=400,
            detail="Invalid table name. Use letters, numbers, and underscores only.",
        )

    policy_name = f"{table_name}_anon_all"
    sql = f"""
CREATE TABLE IF NOT EXISTS public.{table_name} (
  id TEXT PRIMARY KEY,
  meeting_title TEXT NOT NULL,
  saved_at TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.{table_name} ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = '{table_name}'
      AND policyname = '{policy_name}'
  ) THEN
    CREATE POLICY {policy_name}
      ON public.{table_name}
      FOR ALL
      TO anon, authenticated
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
""".strip()

    api_url = f"https://api.supabase.com/v1/projects/{project_ref}/database/query"
    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                api_url,
                headers={
                    "Authorization": f"Bearer {token}",
                    "Content-Type": "application/json",
                },
                json={"query": sql},
            )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to reach Supabase API: {str(exc)}")

    if resp.status_code in (401, 403):
        raise HTTPException(
            status_code=resp.status_code,
            detail="Invalid or unauthorized Supabase Personal Access Token (sbp_...).",
        )
    if resp.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail=f"Supabase project '{project_ref}' not found for this access token.",
        )
    if resp.status_code >= 400:
        detail = resp.text
        try:
            err_json = resp.json()
            if isinstance(err_json, dict) and err_json.get("message"):
                detail = str(err_json["message"])
        except Exception:
            pass
        raise HTTPException(status_code=resp.status_code, detail=detail)

    return {
        "status": "ok",
        "projectRef": project_ref,
        "tableName": table_name,
        "message": f"Table 'public.{table_name}' and RLS policy are ready.",
    }
