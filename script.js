const socket = io();

const popup = document.getElementById("popup");
const joinBtn = document.getElementById("joinBtn");
const usernameInput = document.getElementById("username");

const messageForm = document.getElementById("message-form");
const messageInput = document.getElementById("message");

const chatBox = document.getElementById("chat-box");
const usersList = document.getElementById("users");
const typing = document.getElementById("typing");

const leaveBtn = document.getElementById("leaveBtn");

let username = "";

// Join Chat

joinBtn.addEventListener("click", () => {

    username = usernameInput.value.trim();

    if (username === "") {
        alert("Enter your username");
        return;
    }

    socket.emit("join", username);

    popup.style.display = "none";

});

// Send Message

messageForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const message = messageInput.value.trim();

    if (message === "") return;

    socket.emit("chatMessage", message);

    messageInput.value = "";

});

// Typing

messageInput.addEventListener("input", () => {

    socket.emit("typing", username);

});

// Receive Message

socket.on("message", (data) => {

    addMessage(data);

});

// Update Users

socket.on("users", (users) => {

    usersList.innerHTML = "";

    users.forEach(user => {

        const li = document.createElement("li");

        li.innerHTML = `<i class="fa-solid fa-user"></i> ${user}`;

        usersList.appendChild(li);

    });

});

// Typing Indicator

socket.on("typing", (name) => {

    typing.innerText = `${name} is typing...`;

    setTimeout(() => {

        typing.innerText = "";

    }, 1000);

});

// Leave Button

leaveBtn.addEventListener("click", () => {

    location.reload();

});

// Add Message

function addMessage(data){

    const div = document.createElement("div");

    if(data.type === "system"){

        div.className = "message system";

        div.innerHTML = data.text;

    }

    else{

        div.className =
            data.username === username
            ? "message sent"
            : "message received";

        div.innerHTML = `
            <h4>${data.username}</h4>
            <p>${data.text}</p>
            <span>${data.time}</span>
        `;

    }

    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;

}