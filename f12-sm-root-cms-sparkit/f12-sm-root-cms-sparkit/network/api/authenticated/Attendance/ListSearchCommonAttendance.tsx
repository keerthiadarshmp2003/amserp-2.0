import EndpointClass from "../../BaseEndpoint";

class ListSearchCommonAttendance extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  search: string = "";
  classId: string = "";
  divisionId: string = "";
  fromDate: string = "";
  toDate: string = "";

  constructor() {
    super("/student/attendance/view", EndpointClass.METHODS.GET, true, []);
  }

  input(
    limit: number,
    pageNumber: number,
    search: string,
    classId: string,
    divisionId: string,
    fromDate: string,
    toDate: string
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.search = search;
    this.classId = classId;
    this.divisionId = divisionId;
    this.fromDate = fromDate;
    this.toDate = toDate;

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
      f: this.fromDate,
      t: this.toDate,
    };

    return data;
  }
}

export default ListSearchCommonAttendance;
