export type Difficulty = 'basic' | 'intermediate' | 'advanced';

export interface CatalogItem {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  categoryLabelEn: string;
  section: string;
  difficulty: Difficulty;
  sourcePath: string;
  route: string;
  hasDeepDive: boolean;
}

export interface CatalogCategory {
  id: string;
  label: string;
  labelEn: string;
  count: number;
  route: string;
}

export interface CatalogData {
  version: string;
  totalItems: number;
  totalPages: number;
  categories: CatalogCategory[];
  items: CatalogItem[];
}

export interface AuditIssue {
  file: string;
  line?: number;
  code: string;
  message: string;
  severity: 'error' | 'warning';
}
