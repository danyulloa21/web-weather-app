export function createState() {
  return {
    autocompleteResults: [],
    selectedAutocompleteIndex: -1,
    autocompleteTimeoutId: null,
    statusTimeoutId: null,
    currentSelectedCity: null,
  };
}
