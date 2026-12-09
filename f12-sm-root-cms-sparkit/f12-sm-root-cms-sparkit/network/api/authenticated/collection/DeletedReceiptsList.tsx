import EndpointClass from "../../BaseEndpoint";

class DeletedReceiptsList extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  academicId: string = "";
  studentId: string = "";
  classId: string = "";
  divisionId: string = "";

  constructor() {
    super(
      "/payment/deleted-receipts/report",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    studentId: string,
    classId: string,
    divisionId: string,
    academicId: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.studentId = studentId;
    this.classId = classId;
    this.divisionId = divisionId;
    this.academicId = academicId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      si:
        !this.classId && !this.divisionId && !this.academicId
          ? ""
          : this.studentId,
      ci: this.classId,
      di: this.divisionId,
      ai: this.academicId,
      sp:
        !this.classId && !this.divisionId && !this.academicId
          ? this.studentId
          : "",
    };

    return data;
  }
}

export default DeletedReceiptsList;
