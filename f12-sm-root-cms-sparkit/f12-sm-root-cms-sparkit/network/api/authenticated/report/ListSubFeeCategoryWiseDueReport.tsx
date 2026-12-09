import EndpointClass from "../../BaseEndpoint";

class ListSubCategoryWiseDueReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  date: string = "";
  classId: string = "";
  divisionId: string | undefined = "";
  feeCategory: string = "";
  subCategoryId: string = "";

  constructor() {
    super(
      "/report/sub-category-wise-due",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    limit: number,
    pageNumber: number,
    date: string,
    classId: string,
    divisionId: string | undefined,
    feeCategory: string,
    subCategoryId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.date = date;
    this.classId = classId;
    this.divisionId = divisionId;
    this.feeCategory = feeCategory;
    this.subCategoryId = subCategoryId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      d: this.date,
      // ci: this.classId,
      // di: this.divisionId,
      fc: this.feeCategory,
      sfc: this.subCategoryId,
    };

    return data;
  }
}

export default ListSubCategoryWiseDueReport;
