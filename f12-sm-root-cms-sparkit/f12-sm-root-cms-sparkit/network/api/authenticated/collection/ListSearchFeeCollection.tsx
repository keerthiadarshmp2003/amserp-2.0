import EndpointClass from "../../BaseEndpoint";

class ListSearchFeeCollection extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  orgId: string = "";
  academicId: string = "";
  classId: string = "";
  divisionId: string = "";
  studentId: string = "";
  studentIds: string = "";

  constructor() {
    super("/payment/fee-collection/list", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    orgId: string,
    academicId: string,
    classId: string,
    divisionId: string,
    studentId: string,
    studentIds: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.orgId = orgId;
    this.academicId = academicId;
    this.classId = classId;
    this.divisionId = divisionId;
    this.studentId = studentId;
    this.studentIds = studentIds;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      oi: this.orgId,
      ai: this.academicId,
      ci: this.classId,
      di: this.divisionId,
      s: this.studentIds,
      si: this.studentId,
    };

    return data;
  }
}

export default ListSearchFeeCollection;
