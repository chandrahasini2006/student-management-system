import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

import {
    getAuth,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-auth.js";

import { app } from "./firebase-config.js";


// Connect to Firestore
const db = getFirestore(app);
const auth = getAuth(app);

// Firestore students collection
const studentsCollection = collection(db, "students");


// HTML elements
const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");

let selectedStudentId = null;
let students = [];


// Load students from Firestore
async function loadStudents() {

    try {

        const snapshot = await getDocs(studentsCollection);

        students = [];

        snapshot.forEach((document) => {

            students.push({
                id: document.id,
                name: document.data().name,
                roll: document.data().roll,
                course: document.data().course
            });

        });

        displayStudents(students);

    } catch (error) {

        console.error("Error loading students:", error);

        alert("Unable to load students.");

    }

}


// Display students
function displayStudents(data) {

    table.innerHTML = "";

    data.forEach((student) => {

        const row = table.insertRow();

        row.insertCell(0).innerText = student.name;
        row.insertCell(1).innerText = student.roll;
        row.insertCell(2).innerText = student.course;

        const actionCell = row.insertCell(3);

        actionCell.innerHTML = `
            <button class="edit-btn"
                onclick="editStudent('${student.id}')">
                Edit
            </button>

            <button class="delete-btn"
                onclick="deleteStudent('${student.id}')">
                Delete
            </button>
        `;

    });

}


// Add / Update student
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name =
        document.getElementById("name").value.trim();

    const roll =
        document.getElementById("roll").value.trim();

    const course =
        document.getElementById("course").value.trim();


    if (!name || !roll || !course) {

        alert("Please fill all fields.");

        return;
        

    }


// Check for duplicate roll number
const duplicateStudent = students.find(student =>

    student.roll.toLowerCase() === roll.toLowerCase()
    && student.id !== selectedStudentId

);

if (duplicateStudent) {

    alert("A student with this Roll Number already exists.");

    return;

}



    try {

        // UPDATE existing student
        if (selectedStudentId) {

            const studentRef =
                doc(db, "students", selectedStudentId);

            await updateDoc(studentRef, {

                name: name,
                roll: roll,
                course: course

            });

            alert("Student updated successfully.");

            selectedStudentId = null;

        }

        // ADD new student
        else {

            await addDoc(studentsCollection, {

                name: name,
                roll: roll,
                course: course

            });

            alert("Student added successfully.");

        }


        form.reset();

        await loadStudents();


    } catch (error) {

        console.error("Error saving student:", error);

        alert("Error saving student.");

    }

});


// Edit student
window.editStudent = function (studentId) {

    const student =
        students.find(s => s.id === studentId);


    if (!student) return;


    document.getElementById("name").value =
        student.name;

    document.getElementById("roll").value =
        student.roll;

    document.getElementById("course").value =
        student.course;


    selectedStudentId = studentId;

};


// Delete student
window.deleteStudent = async function (studentId) {

    if (!confirm("Are you sure you want to delete this student?")) {

        return;

    }


    try {

        await deleteDoc(
            doc(db, "students", studentId)
        );

        alert("Student deleted successfully.");

        await loadStudents();


    } catch (error) {

        console.error("Error deleting student:", error);

        alert("Error deleting student.");

    }

};


// Search students
document
    .getElementById("searchInput")
    .addEventListener("keyup", function () {

        const search =
            this.value.toLowerCase().trim();


        const filteredStudents =
            students.filter(student =>

                student.name
                    .toLowerCase()
                    .includes(search)

                ||

                student.roll
                    .toLowerCase()
                    .includes(search)

            );


        displayStudents(filteredStudents);

    });


// Initial load
// Wait until Firebase confirms the authentication state
onAuthStateChanged(auth, (user) => {

    if (user) {

        console.log("Authenticated user:", user.email);

        loadStudents();

    } else {

        console.log("No authenticated user.");

        window.location.href = "login.html";

    }

});