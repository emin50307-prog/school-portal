const initialData = {
    users: [
        { id: "T1", name: "Dr. Thorne", passcode: "math123", role: "teacher", subject: "Mathematics" },
        { id: "S1", name: "Alex Smith", passcode: "stud789", role: "student", year: "11" }
    ],
    homework: [],
    classroom: {
        textbooks: [{title: "Advanced Algebra", link: "#"}, {title: "Physics Principles", link: "#"}],
        notebooks: [{title: "Main Notes", lastEdit: "2026-02-18"}],
        classwork: []
    },
    behaviour: [],
    detentions: [],
    systemLogs: []
};

if (!localStorage.getItem('school_db')) {
    localStorage.setItem('school_db', JSON.stringify(initialData));
}