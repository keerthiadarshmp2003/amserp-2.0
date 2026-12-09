export interface FineList {
    i: string,
    n: string,
    fc: string,
    ai: string,
    fa: string,
    ft: string,
}


export interface FineFormProps {
    orgId: string;
    categoryId: string;
    session: any;
    handleClose: () => void;
    handleLoadApi: () => void;
}
