export interface DeleteModal {
        isOpenDelete: boolean;
        titleDelete: string;
        body: string;
        btnTxt: string;
        cancelTxt: string;
        handleSubmit: () => void;
}

export interface ModalState {
        isOpen: boolean;
        title: string;
        data: any;
}