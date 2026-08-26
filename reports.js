import {
    getFirestore,
    collection,
    getDocs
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
const studentsCollection =
    collection(db, "students");

const marksCollection =
    collection(db, "marks");

const attendanceCollection =
    collection(db, "attendance");


// HTML element
const reportOutput =
    document.getElementById("reportOutput");


// Generate Report
window.generateReport = async function () {

    const studentId =
        document
            .getElementById("studentId")
            .value
            .trim();


    if (!studentId) {

        reportOutput.innerHTML = `
            <div class="report-card">
                <h2>Please Enter Student ID</h2>
                <p>Enter a valid Student ID to generate the report.</p>
            </div>
        `;

        return;

    }


    try {

        // Get Students
        const studentsSnapshot =
            await getDocs(studentsCollection);


        // Get Marks
        const marksSnapshot =
            await getDocs(marksCollection);


        // Get Attendance
        const attendanceSnapshot =
            await getDocs(attendanceCollection);


        // Find student
        let student = null;


        studentsSnapshot.forEach(
            (studentDoc) => {

                const data =
                    studentDoc.data();


                if (
                    data.roll === studentId
                ) {

                    student = {

                        id:
                            studentDoc.id,

                        name:
                            data.name,

                        roll:
                            data.roll,

                        course:
                            data.course

                    };

                }

            }
        );


        // Student not found
        if (!student) {

            reportOutput.innerHTML = `
                <div class="report-card">
                    <h2>No Student Found</h2>
                    <p>Please enter a valid Student ID.</p>
                </div>
            `;

            return;

        }


        // Get student marks
        const studentMarks = [];


        marksSnapshot.forEach(
            (marksDoc) => {

                const data =
                    marksDoc.data();


                if (
                    data.studentId ===
                    student.id
                ) {

                    studentMarks.push(data);

                }

            }
        );


        // Get student attendance
        const studentAttendance = [];


        attendanceSnapshot.forEach(
            (attendanceDoc) => {

                const data =
                    attendanceDoc.data();


                if (
                    data.studentId ===
                    student.id
                ) {

                    studentAttendance.push(data);

                }

            }
        );


        // Calculate marks
        let totalMarks = 0;


        let marksRows = "";


        studentMarks.forEach(
            (record) => {

                totalMarks +=
                    Number(record.marks);


                marksRows += `
                    <tr>

                        <td>
                            ${record.subject}
                        </td>

                        <td>
                            ${record.marks}
                        </td>

                    </tr>
                `;

            }
        );


        let average = 0;


        if (
            studentMarks.length > 0
        ) {

            average =
                (
                    totalMarks /
                    studentMarks.length
                ).toFixed(2);

        }


        // Grade
        let grade;


        if (average >= 90) {

            grade = "A+";

        } else if (average >= 80) {

            grade = "A";

        } else if (average >= 70) {

            grade = "B";

        } else if (average >= 60) {

            grade = "C";

        } else {

            grade = "F";

        }


        // Attendance
        const present =
            studentAttendance.filter(
                record =>
                    record.status ===
                    "Present"
            ).length;


        const absent =
            studentAttendance.filter(
                record =>
                    record.status ===
                    "Absent"
            ).length;


        const totalClasses =
            studentAttendance.length;


        let attendancePercentage = 0;


        if (
            totalClasses > 0
        ) {

            attendancePercentage =
                (
                    (present /
                        totalClasses) *
                    100
                ).toFixed(2);

        }


        // Display report
        reportOutput.innerHTML = `

            <div class="report-card">

                <h2>
                    Student Information
                </h2>


                <div class="student-info">

                    <p>
                        <strong>Name:</strong>
                        ${student.name}
                    </p>

                    <p>
                        <strong>Student ID:</strong>
                        ${student.roll}
                    </p>

                    <p>
                        <strong>Course:</strong>
                        ${student.course}
                    </p>

                </div>


                <h2>
                    Marks Report
                </h2>


                <table>

                    <thead>

                        <tr>

                            <th>
                                Subject
                            </th>

                            <th>
                                Marks
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        ${
                            marksRows ||
                            `
                            <tr>

                                <td colspan="2">
                                    No Marks Available
                                </td>

                            </tr>
                            `
                        }

                    </tbody>

                </table>


                <div class="summary">

                    <p>
                        <strong>
                            Total Marks:
                        </strong>

                        ${totalMarks}
                    </p>


                    <p>
                        <strong>
                            Average:
                        </strong>

                        ${average}
                    </p>


                    <p>
                        <strong>
                            Grade:
                        </strong>

                        <span class="grade">
                            ${grade}
                        </span>
                    </p>

                </div>


                <h2>
                    Attendance Report
                </h2>


                <div class="summary">

                    <p>
                        <strong>
                            Total Classes:
                        </strong>

                        ${totalClasses}
                    </p>


                    <p>
                        <strong>
                            Present:
                        </strong>

                        <span class="present">
                            ${present}
                        </span>
                    </p>


                    <p>
                        <strong>
                            Absent:
                        </strong>

                        <span class="absent">
                            ${absent}
                        </span>
                    </p>


                    <p>
                        <strong>
                            Attendance Percentage:
                        </strong>

                        ${attendancePercentage}%
                    </p>

                </div>

            </div>

        `;


    } catch (error) {

        console.error(
            "Error generating report:",
            error
        );


        reportOutput.innerHTML = `
            <div class="report-card">

                <h2>
                    Error Generating Report
                </h2>

                <p>
                    Please check the browser console.
                </p>

            </div>
        `;

    }

};


// Authentication
onAuthStateChanged(
    auth,
    (user) => {

        if (user) {

            console.log(
                "Authenticated user:",
                user.email
            );

        } else {

            window.location.href =
                "login.html";

        }

    }
);