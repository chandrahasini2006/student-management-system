import {
    getAuth,
    signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { app } from "./firebase-config.js";

const auth = getAuth(app);

const form = document.getElementById("loginForm");
const message = document.getElementById("message");

form.reset();

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value.trim();

    message.innerText = "";
    message.style.color = "red";

    if (email === "" || password === "") {

        message.innerText =
            "Please enter your email and password.";

        return;
    }

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        message.style.color = "green";

        message.innerText =
            "Login successful! Redirecting...";

        setTimeout(() => {

            window.location.href =
                "dashboard.html";

        }, 1000);

    } catch (error) {

        console.error(error);

        message.style.color = "red";

        if (
            error.code ===
            "auth/invalid-credential"
        ) {

            message.innerText =
                "Invalid email or password.";

        } else {

            message.innerText =
                "Login failed. Please try again.";

        }

    }

});