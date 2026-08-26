import {
    getFirestore,
    collection,
    getDocs,
    addDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { app } from "./firebase-config.js";


// Firebase
const db = getFirestore(app);
const auth = getAuth(app);


// Firestore collections
const studentsCollection = collection(db, "students");
const attendanceCollection = collection(db, "attendance");


// HTML elements
const form = document.getElementById("attendanceForm");
const table = document.getElementById("attendanceTable");

const studentSelect =
    document.getElementById("studentSelect");

const presentCount =
    document.getElementById("presentCount");

const absentCount =
    document.getElementById("absentCount");

const totalCount =
    document.getElementById("totalCount");


// Store attendance in memory
let attendance = [];


// Store students
let students = [];


// Load students from Firestore
async function loadStudents() {

    try {

        const snapshot =
            await getDocs(studentsCollection);

        students = [];

        studentSelect.innerHTML =
            `<option value="">Select Student</option>`;

        snapshot.forEach((studentDoc) => {

    const data = studentDoc.data();

    const student = {
        id: studentDoc.id,
        name: data.name,
        roll: data.roll,
        course: data.course
    };

    students.push(student);

    const option = window.document.createElement("option");

    option.value = student.id;

    option.textContent =
        `${student.roll} - ${student.name}`;

    studentSelect.appendChild(option);
});

    } catch (error) {

        console.error(
            "Error loading students:",
            error
        );

        alert("Unable to load students.");

    }

}


// Load attendance from Firestore
async function loadAttendance() {

    try {

        const snapshot =
            await getDocs(attendanceCollection);

        attendance = [];

        snapshot.forEach((attendanceDoc) => {

            const data = attendanceDoc.data();

            attendance.push({

                id: attendanceDoc.id,

                studentId: data.studentId,

                roll: data.roll,

                name: data.name,

                date: data.date,

                status: data.status

            });

        });

        displayAttendance(attendance);

    } catch (error) {

        console.error(
            "Error loading attendance:",
            error
        );

        alert("Unable to load attendance.");

    }

}


// Display attendance
function displayAttendance(data) {

    table.innerHTML = "";

    data.forEach((record) => {

        const row = table.insertRow();

        row.insertCell(0).innerText =
            record.roll;

        row.insertCell(1).innerText =
            record.name;

        row.insertCell(2).innerText =
            record.date;


        const statusCell =
            row.insertCell(3);

        statusCell.innerText =
            record.status;

        statusCell.className =
            record.status === "Present"
                ? "present"
                : "absent";


        const actionCell =
            row.insertCell(4);

        actionCell.innerHTML = `
            <button
                class="delete-btn"
                onclick="deleteAttendance('${record.id}')">
                Delete
            </button>
        `;

    });

    updateSummary();

}


// Update summary
function updateSummary() {

    const present =
        attendance.filter(
            record => record.status === "Present"
        ).length;


    const absent =
        attendance.filter(
            record => record.status === "Absent"
        ).length;


    presentCount.innerText =
        present;

    absentCount.innerText =
        absent;

    totalCount.innerText =
        attendance.length;

}


// Add attendance
form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const selectedStudentId =
            studentSelect.value;

        const status =
            document.getElementById("status").value;


        if (!selectedStudentId) {

            alert("Please select a student.");

            return;

        }


        const student =
            students.find(
                s => s.id === selectedStudentId
            );


        if (!student) {

            alert("Student not found.");

            return;

        }


        const date =
            new Date().toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );


        try {

            await addDoc(
                attendanceCollection,
                {

                    studentId:
                        student.id,

                    roll:
                        student.roll,

                    name:
                        student.name,

                    date:
                        date,

                    status:
                        status

                }
            );


            alert(
                "Attendance marked successfully."
            );


            form.reset();

            await loadAttendance();


        } catch (error) {

            console.error(
                "Error saving attendance:",
                error
            );

            alert(
                "Error saving attendance."
            );

        }

    }
);


// Delete attendance
window.deleteAttendance =
    async function (attendanceId) {

        if (
            !confirm(
                "Are you sure you want to delete this attendance record?"
            )
        ) {

            return;

        }


        try {

            await deleteDoc(
                doc(
                    db,
                    "attendance",
                    attendanceId
                )
            );


            alert(
                "Attendance deleted successfully."
            );


            await loadAttendance();


        } catch (error) {

            console.error(
                "Error deleting attendance:",
                error
            );

            alert(
                "Error deleting attendance."
            );

        }

    };


// Search
document
    .getElementById("searchInput")
    .addEventListener(
        "keyup",
        function () {

            const search =
                this.value
                    .toLowerCase()
                    .trim();


            const filtered =
                attendance.filter(record =>

                    record.roll
                        .toLowerCase()
                        .includes(search)

                    ||

                    record.name
                        .toLowerCase()
                        .includes(search)

                );


            displayAttendance(filtered);

        }
    );


// Wait for Firebase authentication
onAuthStateChanged(
    auth,
    async (user) => {

        if (user) {

            console.log(
                "Authenticated user:",
                user.email
            );


            await loadStudents();

            await loadAttendance();

        } else {

            console.log(
                "No authenticated user."
            );

            window.location.href =
                "login.html";

        }

    }
);