let form = document.getElementById("form");

form.onsubmit = function(e) {
    e.preventDefault();

    let n = document.getElementById("name").value;
    let em = document.getElementById("email").value;

    document.getElementById("list").innerHTML +=
        `<li>${n} - ${em}</li>`;

    form.reset();
};