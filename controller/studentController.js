/*
import Student from "../models/student.js";

export  function getStudents(req,res){
    Student.find().then(
       (data)=>{
        res.status(200).json(data)
       } 
    )
}

export function saveStudent(req, res){

    const student = new Student({
        name: req.body.name,
        age: req.body.age,
        stream: req.body.stream,
        email: req.body.email
    });

    student.save()
        .then(() => {
            res.json({
                message: "Student Added successfully"
            });
        })
        .catch((error) => {
            console.log(error);

            res.status(500).json({
                message: "Student adding failed"
            });
        });

    }


    export function deleteStudent(req,res){
        console.log(req)
    }

    export function updateStudent(req,res){
                console.log("This is a put request..")

    }

    */