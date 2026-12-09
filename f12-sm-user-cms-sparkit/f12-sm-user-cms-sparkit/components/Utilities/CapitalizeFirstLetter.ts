function capitalizeFirstLetter(inputString: any): string {
    if (typeof inputString === 'string' && inputString.length > 0) {
        return inputString.charAt(0).toUpperCase() + inputString.slice(1).toLowerCase();
    } else {
        return inputString;
    }
}

export default capitalizeFirstLetter;
