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
const marksCollection = collection(db, "marks");


// HTML elements
const form = document.getElementById("marksForm");
const table = document.getElementById("marksTable");

const studentSelect =
    document.getElementById("studentSelect");

const totalRecords =
    document.getElementById("totalRecords");

const averageMarks =
    document.getElementById("averageMarks");

const highestMarks =
    document.getElementById("highestMarks");


// Store marks in memory
let marksData = [];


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


            const option =
                window.document.createElement("option");


            option.value =
                student.id;


            option.textContent =
                `${student.roll} - ${student.name}`;


            studentSelect.appendChild(option);

        });


    } catch (error) {

        console.error(
            "Error loading students:",
            error
        );

        alert(
            "Unable to load students."
        );

    }

}


// Load marks from Firestore
async function loadMarks() {

    try {

        const snapshot =
            await getDocs(marksCollection);

        marksData = [];


        snapshot.forEach((marksDoc) => {

            const data =
                marksDoc.data();


            marksData.push({

                id: marksDoc.id,

                studentId:
                    data.studentId,

                roll:
                    data.roll,

                name:
                    data.name,

                subject:
                    data.subject,

                marks:
                    data.marks

            });

        });


        displayMarks(marksData);


    } catch (error) {

        console.error(
            "Error loading marks:",
            error
        );

        alert(
            "Unable to load marks."
        );

    }

}


// Update summary cards
function updateSummary() {

    totalRecords.innerText =
        marksData.length;


    if (marksData.length === 0) {

        averageMarks.innerText = 0;

        highestMarks.innerText = 0;

        return;

    }


    let total = 0;

    let highest = 0;


    marksData.forEach(record => {

        const mark =
            Number(record.marks);


        total += mark;


        if (mark > highest) {

            highest = mark;

        }

    });


    averageMarks.innerText =
        (total / marksData.length)
        .toFixed(1);


    highestMarks.innerText =
        highest;

}


// Display marks
function displayMarks(data) {

    table.innerHTML = "";


    data.forEach((record) => {

        const row =
            table.insertRow();


        row.insertCell(0).innerText =
            record.roll;


        row.insertCell(1).innerText =
            record.name;


        row.insertCell(2).innerText =
            record.subject;


        row.insertCell(3).innerText =
            record.marks;


        const actionCell =
            row.insertCell(4);


        actionCell.innerHTML = `

            <button
                class="delete-btn"
                onclick="deleteMark('${record.id}')">

                Delete

            </button>

        `;

    });


    updateSummary();

}


// Add marks
form.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const selectedStudentId =
            studentSelect.value;


        const subject =
            document
                .getElementById("subject")
                .value
                .trim();


        const marks =
            Number(
                document
                    .getElementById("marks")
                    .value
            );


        if (!selectedStudentId) {

            alert(
                "Please select a student."
            );

            return;

        }


        const student =
            students.find(
                s =>
                    s.id ===
                    selectedStudentId
            );


        if (!student) {

            alert(
                "Student not found."
            );

            return;

        }


        if (
            marks < 0 ||
            marks > 100
        ) {

            alert(
                "Marks must be between 0 and 100."
            );

            return;

        }


        try {

            await addDoc(
                marksCollection,
                {

                    studentId:
                        student.id,

                    roll:
                        student.roll,

                    name:
                        student.name,

                    subject:
                        subject,

                    marks:
                        marks

                }
            );


            alert(
                "Marks added successfully."
            );


            form.reset();


            await loadMarks();


        } catch (error) {

            console.error(
                "Error saving marks:",
                error
            );

            alert(
                "Error saving marks."
            );

        }

    }
);


// Delete marks
window.deleteMark =
    async function (marksId) {

        if (
            !confirm(
                "Are you sure you want to delete this marks record?"
            )
        ) {

            return;

        }


        try {

            await deleteDoc(
                doc(
                    db,
                    "marks",
                    marksId
                )
            );


            alert(
                "Marks deleted successfully."
            );


            await loadMarks();


        } catch (error) {

            console.error(
                "Error deleting marks:",
                error
            );

            alert(
                "Error deleting marks."
            );

        }

    };


// Search by Student ID or Name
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
                marksData.filter(record =>

                    record.roll
                        .toLowerCase()
                        .includes(search)

                    ||

                    record.name
                        .toLowerCase()
                        .includes(search)

                );


            displayMarks(filtered);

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

            await loadMarks();


        } else {

            console.log(
                "No authenticated user."
            );


            window.location.href =
                "login.html";

        }

    }
);