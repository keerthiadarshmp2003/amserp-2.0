import EndpointClass from "../../BaseEndpoint";

class UploadOnBoardingFile extends EndpointClass {
  file: any = [];
  name: string = "";
  code: string = "";
  isStatus: string = "";

  constructor() {
    super("/subject", EndpointClass.METHODS.POST, true, []);
  }

  input(file: string, name: string, code: string, isStatus: string) {
    this.file = file;
    this.name = name;
    this.code = code;
    this.isStatus = isStatus;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      oi: this.file,
      n: this.name,
      c: this.code,
      ia: this.isStatus,
    };

    return data;
  }
}

export default UploadOnBoardingFile;
