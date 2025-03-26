import { ElementId } from './neo4j.model';

export type FileModelType = 'buildingModel' | 'floorplan' | 'graphDump';

export interface FileModel {
  id: ElementId;
  name: string;
  type: FileModelType;
  size: number;
  sha256: string;
}
