function capitalizeFirstLetter(inputString: any): string {
    if (typeof inputString === 'string' && inputString.length > 0) {
        let formattedString = inputString.replace(/_/g, ' ');
        return formattedString.charAt(0).toUpperCase() + formattedString.slice(1).toLowerCase();
    } else {
        return inputString;
    }
}

export default capitalizeFirstLetter;
