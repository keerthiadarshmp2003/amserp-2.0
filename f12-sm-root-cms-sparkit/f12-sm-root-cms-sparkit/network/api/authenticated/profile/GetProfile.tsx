import EndpointClass from "../../BaseEndpoint";

class GetProfile extends EndpointClass {
    constructor() {
        super("/user/cms", EndpointClass.METHODS.GET, false, []);
    }

    input() {
        this.set_input = true;
    }

    getInput() {
        if (!this.requires_input)
            return null;

        let data: object = {};

        return data;
    }
}

export default GetProfile;
