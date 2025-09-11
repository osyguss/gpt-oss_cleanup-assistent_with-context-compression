export interface BatchCreate {
    "author": string;
    "name": string;
    "path_to_pdf": string;
    "prompt": string;
    "desired_features"?: string[];
}
