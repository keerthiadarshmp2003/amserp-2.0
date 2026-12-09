import EndpointClass from "../../BaseEndpoint";

class ListSearchAbsence extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  classId: string = "";
  divisionId: string = "";
  date: string = "";

  constructor() {
    super(
      "/student/attendance/absentees-report",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    classId: string,
    divisionId: string,
    date: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.classId = classId;
    this.divisionId = divisionId;
    this.date = date;
    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      s: this.search,
      ci: this.classId,
      di: this.divisionId,
      d: this.date,
    };

    return data;
  }
}

export default ListSearchAbsence;
