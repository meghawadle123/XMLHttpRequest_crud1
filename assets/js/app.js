const spinner=document.getElementById("spinner");
const postform=document.getElementById("postform");
const bodycontrol=document.getElementById("body");
const titlecontrol=document.getElementById("title");
const userid=document.getElementById("userid");
const addbtn=document.getElementById("addbtn");
const updatebtn=document.getElementById("updatebtn");
//xmlHttpRequest(callback)or fetch(promise)
const BASE_URL =`https://jsonplaceholder.typicode.com`

const POSTS_URL=`${BASE_URL}/posts`//we want the data from backend
//create a instance/object of xmlhttpRequest
const postcontainer=document.getElementById("postcontainer");


let postArr=[];

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer:2500
    })
}
fetchBlog()
function fetchBlog(){
spinner.classList.remove("d-none")
let xhr=new XMLHttpRequest();

//2 configuration 
//bydefault value of 3rd argument is "true"(async behaviour)

xhr.open("GET",POSTS_URL,true)

//3 send request to server

xhr.send()

//4 we get response from server (success or fail)

xhr.onload=function(){
    if(xhr.status>=200 && xhr.status<299){
         postArr=JSON.parse(xhr.response)
        createpostcards(postArr);
        spinner.classList.add("d-none")
    }else{
        console.log("something went wrong");
        spinner.classList.add("d-none")

    }
}
}





function createpostcards(arr){
    let result = "";

    for(let i=arr.length-1;i>=0;i--){
        result += `
        <div class="col-md-4 mb-4" id="${arr[i].id}">
            <div class="card h-100">
                <div class="card-header">
                    <h5 class="mb-0">${arr[i].title}</h5>
                </div>
                <div class="card-body">
                    <p class="m-0">
                        ${arr[i].body}
                    </p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onedit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                    <button onclick="onremove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        </div>`;
    }
    postcontainer.innerHTML = result;
}


function onpostsubmit(eve){
    eve.preventDefault();
    let post_obj={
        title:titlecontrol.value,
        body:bodycontrol.value,
        userId:userid.value
    }

    spinner.classList.remove("d-none");//spinner show
  //get post obj form from control

  //Api call to send post obj to server side
  let xhr=new XMLHttpRequest();
  xhr.open("POST",POSTS_URL,true);

  xhr.send(JSON.stringify(post_obj));//seding data to backend

  xhr.onload=function(){
    //we got resopnse
     if(xhr.status>=200 &&xhr.status<=299){
       let res= JSON.parse(xhr.response) // (backend will give id)
       postform.reset();
        let col=document.createElement("div");
        col.className="col-md-4 mb-4";
        col.id=res.id //we got the response in the from for json data thats why convert it into parse js object
        col.innerHTML=`
            <div class="card h-100">
                <div class="card-header">
                    <h5 class="mb-0">${ post_obj.title}</h5>
                </div>
                <div class="card-body">
                    <p class="m-0">
                        ${ post_obj.body}
                    </p>
                </div>
                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onedit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                    <button onclick="onremove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                </div>
            </div>
        `
   
     postcontainer.prepend(col);//we are using dummy backend for that reason after refresh it does not show
     spinner.classList.add("d-none");//hide spinner(when we got respose then spinner hide)
   //api call sucess and fail hide the spineer
    }  else{
        console.log("something went wrong");
        spinner.classList.add("d-none");
    }
  }
  //if api call success then create new post-card for the new blog in ui
  // create cards and prepend it in postcontainer

  //else show error msg in snackbar

}

function onremove(eve){
let Remove_id=eve.closest(".col-md-4").id;
let getconfirm=confirm(`you want to remove ${Remove_id}`);
if(getconfirm){
    let remove_url=`${BASE_URL}/posts/${Remove_id}`
    let xhr=new XMLHttpRequest();
    xhr.open("DELETE",remove_url,true);
    xhr.send();
    xhr.onload=function(){
        if(xhr.status>=200 && xhr.status<=299){
            eve.closest(".col-md-4").remove();
            snackbar(`the post with id ${Remove_id} is removed successfully !!!`,"success")
        }
    }
}

}

function onedit(ele){//ele will give button
let Edit_id=ele.closest(".col-md-4").id;
localStorage.setItem("Edit_id",Edit_id);
//no need api call becoz we want modify the same object that we have alredy data in frontend but we are using here api call to practice
let edit_url=`${BASE_URL}/posts/${Edit_id}`
//api call start spinner show
spinner.classList.remove("d-none");
//we have api call url, we want to get data then

let xhr=new XMLHttpRequest();

xhr.open("GET",edit_url,true);

xhr.send(null);//in get method we wont send anything

//json object convert javascript object- json.parse
//jsvascript object convert json object -json.stringify
xhr.onload=function(){
    if(xhr.status>=200 && xhr.status<300){
        let obj=JSON.parse(xhr.response);
        
        titlecontrol.value=obj.title;
        bodycontrol.value=obj.body;
        userid.value=obj.userId;
        updatebtn.classList.remove("d-none");
        addbtn.classList.add("d-none");
        //api call sucess then add
        spinner.classList.add("d-none");//hide spinner
       
    }else{
        spinner.classList.add("d-none");
    }
}
}


function onupdatehanler(){
    //get the update_id(edit_id)

   let Update_id=localStorage.getItem("Edit_id")
  localStorage.removeItem("Edit_id");
    //get the update_obj (there is not id in this updated obj) we will not get id from form-control we should set it in localstorage
    ///that we will set in edit time

let updated_obj={
    title:titlecontrol.value,
    body:bodycontrol.value,
    userId:userid.value,
    id:Update_id
}
  
console.log(updated_obj)
let Update_url=`${BASE_URL}/posts/${Update_id}`
spinner.classList.remove("d-none");

    //api call
  let xhr=new XMLHttpRequest();
  xhr.open("PATCH",Update_url,true);
  xhr.send(JSON.stringify(updated_obj));
  xhr.onload=function(){
    if(xhr.status>=200 && xhr.status<=299){
        let res=JSON.parse(xhr.response);
        postform.reset();
        let col=document.getElementById(Update_id);
        let h5=col.querySelector(".card-header h5");
        let p=col.querySelector(".card-body p");
        h5.innerText=updated_obj.title;
        p.innerText=updated_obj.body;
        updatebtn.classList.add("d-none");
        addbtn.classList.remove("d-none");
       spinner.classList.add("d-none");
        snackbar(`the post is updated with id ${Update_id} successfully`,"success");
    }else{
        spinner.classList.add("d-none")
    }
  }
}
postform.addEventListener("submit",onpostsubmit);

updatebtn.addEventListener("click",onupdatehanler)