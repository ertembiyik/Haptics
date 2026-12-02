import Foundation

enum AuthSessionError: LocalizedError {
    case invalidStateToChangeUserInfo
    case invalidStateToCheckUserInfo

    var errorDescription: String? {
        switch self {
        case .invalidStateToChangeUserInfo:
            return "Tried to change user info from invalid auth state"
        case .invalidStateToCheckUserInfo:
            return "Tried to check user info from invalid auth state"
        }
    }
}
