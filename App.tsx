import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Button, TextInput, Image } from 'react-native';
import { initializeApp } from "firebase/app";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';


import { 
  initializeAuth,
  getAuth,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  UserCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  getReactNativePersistence
} from 'firebase/auth';

import { 
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  QuerySnapshot 
} from 'firebase/firestore';
import { useEffect, useState } from 'react';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// cada servicio tiene que inicializarse

// inicialización en memoria volátil
//const auth = getAuth(app);

// inicialización en memoria persistence
const auth = initializeAuth(app, {persistence: getReactNativePersistence(ReactNativeAsyncStorage)});


const db = getFirestore(app);


export default function App() {

  const[email, setEmail] = useState("");
  const[password, setPassword] = useState("");
  const[nombre, setNombre] = useState("");
  const[raza, setRaza] = useState("");

  useEffect(() => {
    
    // escuchamos cambios en status de autenticación
    onAuthStateChanged(auth, user => {
      if(user) {
        console.log("ONAUTHSTATECHANGED: USUARIO VALIDO " + user.email);
      } else {
        console.log("ONAUTHSTATECHANGED: USUARIO SALIO"); 
      }
    });

    // escuchamos actualizaciones de base de datos en tiempo real
    onSnapshot(
      collection(db, "perritos"),
      querySnapshot => {
        console.log("************* NUEVA SNAPSHOT");
        querySnapshot.forEach(currentDocument => {
          console.log(currentDocument.data());
        });
      }
    );
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <TextInput 
        placeholder='email'
        onChangeText={text => {
          setEmail(text);
        }}
      />
      <TextInput 
        placeholder='password'
        secureTextEntry={true}
        onChangeText={text => {
          setPassword(text);
        }}
      />
      <Button 
        title='Registrarse'
        onPress={() => {

          // para lidiar con llamadas asíncronas podemos:
          // 1. que no nos importe
          // 2. suscribir lógica a la resolución de la promise
          // 3. utilizar "await" para esperar respuesta (tiene que ser dentro de un método asíncrono)

          createUserWithEmailAndPassword(auth, email, password)
          .then((userCredential : UserCredential) => {
            console.log("NUEVO USUARIO REGISTRADO: " + userCredential.user.email);
          })
          .catch(error => {
            alert("ERROR EN CREACIÓN DE USUARIO: " + error + " " + error.code);
          });
        }}
      />
      <Button 
        title='Log in'
        onPress={() => {

          signInWithEmailAndPassword(auth, email, password)
          .then(userCredential => {
            console.log("USUARIO HIZO LOG IN: " + userCredential.user.email);
          }) 
          .catch(error => {
            alert("ERROR EN LOG IN: " + error + " " + error.code);
          });
        }}
      />
      <Button 
        title='Log out'
        onPress={() => {
          auth.signOut().then(() => {
            console.log("SIGN OUT EADO");
          });
          
        }}
      />
      <Button 
        title='Reset password'
        onPress={() => {
          sendPasswordResetEmail(auth, email)
          .then(() => {
            console.log("EMAIL ENVIADO");
          });
        }}
      />
      <TextInput 
        placeholder='nombre'
        onChangeText={text => {
          setNombre(text);
        }}
      />
      <TextInput 
        placeholder='raza'
        onChangeText={text => {
          setRaza(text);
        }}
      />
      <Button 
        title='agregar'
        onPress={async () => {

          // bloque try-catch
          // cuando ejecutamos código que sabemos puede lanzar una excepción de runtime
          // una buena práctica es encapsularlo en try-catch
          try {

            var perritosCollection = collection(db, "perritos");

            const newDoc = await addDoc(
              perritosCollection,
              {
                nombre: nombre,
                raza: raza
              }
            );

            console.log("ID DEL NUEVO PERRITO:  " + newDoc.id);

          } catch(e) {
            console.log("EXCEPCION: " + e);
          } finally {
            // este pedacito se usa para limpieza / liberación de recursos
          }
        }}
      />
      <Button 
        title='obtener todos'
        onPress={async() => {
          const perritos = collection(db, "perritos");
          var snapshot = await getDocs(perritos);
          snapshot.forEach(currentDocument => {
            console.log(currentDocument.data());
          });
        }}
      />
      <Button 
        title='query'
        onPress={async () => {

          const perritos = collection(db, "perritos");
          const q = query(perritos, where("raza", "==", "Labrador"));
          const snapshot = await getDocs(q);
          snapshot.forEach(currentDocument => {
            console.log(currentDocument.data());
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
