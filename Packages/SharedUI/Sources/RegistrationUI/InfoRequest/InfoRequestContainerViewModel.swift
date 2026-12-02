import Foundation
import Dependencies

final class InfoRequestContainerViewModel {

    @Dependency(\.authSession) private var authSession

    var signInName: String? {
        self.authSession.signInName
    }

    func update(username: String) async throws {
        try await self.authSession.update(username: username)
    }

    func update(emoji: String) async throws {
        try await self.authSession.update(emoji: emoji)
    }

    func update(name: String) async throws {
        try await self.authSession.update(name: name)
    }

    func refreshAuthStateForCurrentUser() {
        self.authSession.refreshAuthStateForCurrentUser()
    }

}
