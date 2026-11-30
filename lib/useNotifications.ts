import { getMessaging, getToken, isSupported, Messaging } from "firebase/messaging";

import firebaseApp from "./firebaseConfig";
import { useNotificationManagement } from "./seasonDBO";
import useLocalStorage from "./useLocalStorage";
import { IS_MOCK } from "./mockMode";

const MOCK_TOKEN = "mock-device-token"

// Pas hier aangemaakt (niet bij het opstarten van de app), zodat Messaging niet in de eerste bundel zit.
// Zonder service worker blijft hij leeg, net als eerder.
let messaging: Messaging | undefined
const messagingInstance = () => (messaging ??= 'serviceWorker' in navigator ? getMessaging(firebaseApp) : undefined) as Messaging

const vapidKey = 'BKNAYYQvHbJ2LRseRkUSVQd-zEPt-K-gbJ8ZF4oMKlCWqvd29EZxScLs-ItiSrfj57FMKQBkvI-_Bbb0FZH17kY'

const useNotifications = (userId: string) => {
  const [isDeviceSubscribed, setIsDeviceSubscribed] = useLocalStorage<boolean>(`push-notification-registered`, false)
  const { upsertNotification, removeNotification } = useNotificationManagement(userId)
  let canRegisterDevice = 'serviceWorker' in navigator
  isSupported().then(deviceSupportsPush => canRegisterDevice &&= deviceSupportsPush )

  const subscribeDevice = () => {
    if (IS_MOCK) {
      // Mock-modus: geen echte push-registratie bij Firebase Messaging.
      upsertNotification(MOCK_TOKEN)
      setIsDeviceSubscribed(true)
      return
    }
    if (!isDeviceSubscribed) {
      getToken(messagingInstance(), { vapidKey }).then((currentToken) => {
        if (currentToken) {
          // Send the token to your server and update the UI if necessary
          // ...
          upsertNotification(currentToken)
          setIsDeviceSubscribed(true)
        } else {
          // Show permission request UI
          console.log('No registration token available. Request permission to generate one.');
          // ...
        }
      }).catch((err) => {
        console.log('An error occurred while retrieving token. ', err);
        // ...
      });
    }
  }

  const updateDeviceToken = () => {
    if (IS_MOCK) return
    if (isDeviceSubscribed) {
      getToken(messagingInstance(), { vapidKey }).then((currentToken) => {
        if (currentToken) {
          // Send the token to your server and update the UI if necessary
          // ...
          upsertNotification(currentToken)
        } else {
          // Show permission request UI
          console.log('No registration token available. Request permission to generate one.');
          // ...
        }
      }).catch((err) => {
        console.log('An error occurred while retrieving token. ', err);
        // ...
      });
    }
  }

  const unSubscribeDevice = () => {
    if (IS_MOCK) {
      removeNotification(MOCK_TOKEN)
      setIsDeviceSubscribed(false)
      return
    }
    if (isDeviceSubscribed) {
      setIsDeviceSubscribed(false)

      getToken(messagingInstance(), { vapidKey }).then((currentToken) => {
        if (currentToken) {
          removeNotification(currentToken)
        }
      }).catch((err) => {
        console.log('An error occurred while retrieving token. ', err);
      })
    }
  }

  return { isDeviceSubscribed, canRegisterDevice, subscribeDevice, updateDeviceToken, unSubscribeDevice }
}

export { useNotifications }