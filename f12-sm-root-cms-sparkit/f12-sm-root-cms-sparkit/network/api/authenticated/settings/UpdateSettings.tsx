import EndpointClass from "../../BaseEndpoint";

class UpdateSettings extends EndpointClass {
  id: string = "";
  key: string = "";
  value: string = "";

  constructor(id: string) {
    super(
      "/organization/cms/organization/settings/{{1}}",
      EndpointClass.METHODS.PATCH,
      true,
      [id]
    );
  }

  input(id: string, key: string, value: string) {
    this.id = id;
    this.key = key;
    this.value = value;

    this.set_input = true;
  }

  getInput() {
    if (!this.requires_input) return null;

    let data: object = {
      i: this.id,
      k: this.key,
      v: this.value,
    };

    return data;
  }
}

export default UpdateSettings;
