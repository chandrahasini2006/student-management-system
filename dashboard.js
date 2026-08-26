import {
    getFirestore,
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import {
    getAuth,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { app } from "./firebase-config.js";


// Firebase
const db = getFirestore(app);
const auth = getAuth(app);


// Firestore collections
const studentsCollection =
    collection(db, "students");

const attendanceCollection =
    collection(db, "attendance");


// Check authentication
onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;

    }


    // Welcome message
    document.getElementById("welcome").innerText =
        `Welcome, ${user.email}!`;


    // Load dashboard data
    await loadDashboardData();

});


// Load Dashboard Data
async function loadDashboardData() {

    try {

        // Get Students
        const studentsSnapshot =
            await getDocs(studentsCollection);


        // Get Attendance
        const attendanceSnapshot =
            await getDocs(attendanceCollection);


        // -------------------------
        // Total Students
        // -------------------------

        const students = [];


        studentsSnapshot.forEach((studentDoc) => {

            const data =
                studentDoc.data();

            students.push(data);

        });


        document.getElementById("studentCount").innerText =
            students.length;


        // -------------------------
        // Courses
        // -------------------------

        const courses =
            new Set();


        students.forEach((student) => {

            if (student.course) {

                courses.add(
                    student.course.trim()
                );

            }

        });


        document.getElementById("courseCount").innerText =
            courses.size;


        // -------------------------
        // Attendance Percentage
        // -------------------------

        let present = 0;
        let totalAttendance = 0;


        attendanceSnapshot.forEach((attendanceDoc) => {

            const data =
                attendanceDoc.data();


            totalAttendance++;


            if (
                data.status === "Present"
            ) {

                present++;

            }

        });


        let attendancePercentage = 0;


        if (totalAttendance > 0) {

            attendancePercentage =
                (
                    (present /
                        totalAttendance) *
                    100
                ).toFixed(1);

        }


        document.getElementById("attendanceCount").innerText =
            `${attendancePercentage}%`;


        // -------------------------
        // Faculty
        // -------------------------

        // Faculty module is not implemented yet.
        document.getElementById("facultyCount").innerText =
            "0";


    } catch (error) {

        console.error(
            "Error loading dashboard:",
            error
        );

    }

}


// Logout
window.logout = async function () {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        console.error("Logout failed:", error);

        alert("Logout failed. Please try again.");

    }

};