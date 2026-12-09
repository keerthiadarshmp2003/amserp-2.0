export interface AlbumList {
    i: string;
    t: string;
    a: any;
    d: string;
    cb: string;
    ia: boolean;
}

export interface AlbumView {
    id: string;
    title: string;
    images: string;
    status: boolean;
    isPublic: boolean;
    createdDate: string;
    createdBy: string;
}

export interface AlbumListImage {
    i: string,
    fu: string,
    il: string,
    fn: string,
    ft: string
}

export interface AlbumListProps {
    orgId: string;
    classId: string;
    divisionId: string;
    session: any;
}

export interface AlbumFormProps {
    orgId: string;
    albumId: string;
    session: any;
    classId: string,
    divisionId: string,
    handleClose: () => void;
    handleLoadApi: () => void;
}

