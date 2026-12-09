import EndpointClass from "../../BaseEndpoint";

class ListCategoryWiseDueReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  date: string = "";
  classId: string = "";
  divisionId: string | undefined = "";
  feeCategory: string = "";

  constructor() {
    super(
      "/report/category-wise-due",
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
    feeCategory: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.date = date;
    this.classId = classId;
    this.divisionId = divisionId;
    this.feeCategory = feeCategory;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      d: this.date,
      ci: this.classId,
      di: this.divisionId,
      fc: this.feeCategory,
    };

    return data;
  }
}

export default ListCategoryWiseDueReport;
