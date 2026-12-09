import { StudentImportData } from "@/interface/student/student";
import EndpointClass from "../../BaseEndpoint";

class ImportStudent extends EndpointClass {
  orgId: string = "";
  id: string = "";
  data: string = "";

  constructor() {
    super(
      "/student/import/students/save",
      EndpointClass.METHODS.POST,
      true,
      []
    );
  }

  input(orgId: string, id: string, data: string) {
    this.orgId = orgId;
    this.id = id;
    this.data = data;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.orgId,
      id: this.id,
      data: this.data,
    };

    return data;
  }
}

export default ImportStudent;
