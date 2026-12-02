import Foundation
import FirebaseFirestore
import Dependencies
import RemoteDataModels
import HapticsConfiguration

final class NotificationsSessionManagerImpl: NotificationsSessionManager {

    // Older backends dropped the `id` field; the document id is the user id.
    private struct StoredPushTokens: Decodable {
        let tokens: [RemoteDataModels.PushTokenInfo]
    }

    @Dependency(\.configuration) private var configuration

    private let db = Firestore.firestore()

    private let encoder = Firestore.Encoder()

    func register(userToken: String, for userId: String) async throws {
        let documentRef = self.db.collection(self.configuration.pushTokensPath).document(userId)
        let document = try await documentRef.getDocument()

        let pushToken = RemoteDataModels.PushTokenInfo(token: userToken)

        if document.exists {
            let storedTokens = try document.data(as: StoredPushTokens.self).tokens

            let updatedTokens = storedTokens.filter { tokenInfo in
                tokenInfo.token != userToken
            } + [pushToken]

            let updatedTokensInfo = RemoteDataModels.UserPushTokensInfo(id: userId,
                                                                        tokens: updatedTokens)

            let data = try self.encoder.encode(updatedTokensInfo)
            try await documentRef.updateData(data)
        } else {
            let tokensInfo = RemoteDataModels.UserPushTokensInfo(id: userId,
                                                                 tokens: [pushToken])
            let data = try self.encoder.encode(tokensInfo)
            try await documentRef.setData(data)
        }
    }

    func remove(userToken: String, for userId: String) async throws {
        let documentRef = self.db.collection(self.configuration.pushTokensPath).document(userId)
        let document = try await documentRef.getDocument()

        guard document.exists else {
            return
        }

        let storedTokens = try document.data(as: StoredPushTokens.self).tokens

        let updatedTokens = storedTokens.filter { tokenInfo in
            tokenInfo.token != userToken
        }

        if updatedTokens.isEmpty {
            try await documentRef.delete()
        } else {
            let updatedTokensInfo = RemoteDataModels.UserPushTokensInfo(id: userId,
                                                                        tokens: updatedTokens)

            let data = try self.encoder.encode(updatedTokensInfo)
            try await documentRef.updateData(data)
        }
    }

}
