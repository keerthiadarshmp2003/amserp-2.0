import EndpointClass from "../../BaseEndpoint";

class ListCourseWisePaidReport extends EndpointClass {
  limit: number = 0;
  pageNumber: number = 0;
  classId: string = "";

  constructor() {
    super(
      "/report/course-wise-paid",
      EndpointClass.METHODS.GET,
      true,
      []
    );
  }

  input(
    limit: number,
    pageNumber: number,
    classId: string,
  ) {
    this.limit = limit;
    this.pageNumber = pageNumber;
    this.classId = classId;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      l: this.limit,
      pn: this.pageNumber - 1,
      ci: this.classId,
    };

    return data;
  }
}

export default ListCourseWisePaidReport;
