export interface FeewaiverFormProps {
    feewaiverId: string;
    session: any;
    orgId: string;
    handleClose: () => void;
    handleLoadApi: () => void;
}

export interface FeewaiverListProps {
    orgId: string;
    session: any;
}

export interface FeewaiverList {
    i: string,
    fc: string,
    sfc: string,
    ed: string,
    cg: string,
    c: string,
    g: string,
    dt: string,
    da: string,
}