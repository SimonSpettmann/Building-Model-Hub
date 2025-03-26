import { ElementId } from './neo4j.model';

export interface ProblemDescriptionModel {
  id: ElementId;
  data: Record<string, unknown>;
}
