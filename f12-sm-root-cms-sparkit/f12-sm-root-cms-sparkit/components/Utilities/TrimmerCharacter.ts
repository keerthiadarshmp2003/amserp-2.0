function TrimCharacter(inputString: any): string {
    if (typeof inputString === 'string' && inputString.length > 0) {
        return inputString.length > 10 ? inputString?.slice(0, 10) + "..." : inputString;
    } else {
        return inputString;
    }
}

export default TrimCharacter;
