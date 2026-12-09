export interface ButtonProps {
  title: string;
  icon?: any;
  disabled?: boolean;
  className?: string;
  isForm?: boolean;
  submit?: boolean | any;
  spanClassName?: string;
  onClick?: () => void;
}

export interface SearchProps {
  title?: string;
  className?: string;
  containerClassName?: string;
  functionIn: (text: string) => void;
}

export interface DrawerProps {
  children: any;
  title: string;
  menuItem: any;
  image?: string;
  sessionTitle: string;
  profileImage?: string;
  color?: string;
  isLoginPage: boolean;
  pathname: string;
  globalSearchProps?: GlobalSearchProps;
}

interface GlobalSearchProps {
  children: any;
  state: boolean;
  className: string;
  handleSearch: () => void;
}

export interface ModalProps {
  open: boolean | any;
  modalTitle: string;
  subTitle?: string;
  modalBody: any;
  view?: string;
  closeText?: string | null;
  okText?: string | null;
  isView?: boolean;
  handleClose?: () => void;
  handleOK?: () => void;
  width?: any;
  isTransperantBackground?: boolean;
}

export interface MinHeaderProps {
  title: string;
  Icon: any;
  searchTitle: string;
  buttonTitle: string;
  isButton: boolean;
  filterChildren?: any,
  filterClassName?: string,
  filter?: boolean,
  FilterIcon?: any;
  handleSearch: () => void;
  handleButton: () => void;
  handleFilter: () => void;
  handleRefresh?: () => void;
  handleApplyFilter?: () => void;
}

export interface UtlImageUploadProps {
  imageUrl?: string;
  filename?: string;
  Imagename: string;
  type: string;
  referenceId?: string | any;
  width: string;
  height?: string;
  isPublished: boolean;
  thumbnail: boolean;
  isCertificate?: boolean;
  session: any;
  url?: string;
  isCreate?: boolean;
  rightPosition?: string;
  fileCount?: any;
  isMultiple?: boolean
  isPdfOnly?: boolean
  isAudioOnly?: boolean;
  handleApi: () => void;
  onClick?: () => void;
  handleCreateUpload: any;
  title?: string;
  left?: string;
  isAllType?: boolean;
  toast?: any;
}

export interface UtlTableShimmerProps {
  count: number;
  shimmer: any;
}

export interface UtlThumbnailProps {
  className: string;
  height: number;
}

export interface UtlTabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

export interface UtlExcelUploadProps {
  url: string;
  title: string;
  session: any;
  toast: any;
  isUpdate: boolean;
  handleClose: any;
}