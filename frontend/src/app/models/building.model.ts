import { FileModel } from './file.model';
import { ElementId } from './neo4j.model';
import { ProblemDescriptionModel } from './problem-description.model';

export interface BuildingModelDb {
    id: ElementId;
    name: string;
    location: string | null;
    problemDescription: ElementId | null;
    files: ElementId[];
}

export interface BuildingModel {
    id: ElementId;
    name: string;
    location: string | null;
    problemDescription: ProblemDescriptionModel | null;
    files: FileModel[];
}
