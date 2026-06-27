export interface ActionItem {
  owner: string;
  task: string;
  deadline?: string;
}

export interface MOMResponse {
  summary: string;
  actionItems: ActionItem[];
  confidenceScore: number;
  tokenUsed: number;
}