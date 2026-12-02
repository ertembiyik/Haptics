import UIKit

final class InfoRequestConfig {
    let title: String
    let continueButtonTitle: String
    let textFieldLeadingSymbol: String?
    let placeholder: String
    let textContentType: UITextContentType?
    let autocapitalizationType: UITextAutocapitalizationType
    let completion: (String) async throws -> Void

    init(title: String,
         continueButtonTitle: String,
         textFieldLeadingSymbol: String? = nil,
         placeholder: String,
         textContentType: UITextContentType? = nil,
         autocapitalizationType: UITextAutocapitalizationType = .none,
         completion: @escaping (String) async throws -> Void) {
        self.title = title
        self.continueButtonTitle = continueButtonTitle
        self.textFieldLeadingSymbol = textFieldLeadingSymbol
        self.placeholder = placeholder
        self.textContentType = textContentType
        self.autocapitalizationType = autocapitalizationType
        self.completion = completion
    }
}
