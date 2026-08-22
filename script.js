console.log("JavaScript is working!");

const dashboardView = document.querySelector(".dashboard-view");

const profileView = document.querySelector(".profile-view");

const navigationButtons = document.querySelectorAll("nav button");

const continueButton = document.querySelector("#continue-button");

const welcomeScreen = document.querySelector(".welcome-screen");


console.log(dashboardView);

console.log(profileView);

console.log(navigationButtons);


navigationButtons.forEach(button => {

    button.addEventListener("click", (event) => {

        console.log(event.target.dataset.view);

        const selectedView = event.target.dataset.view;

        if (selectedView === "dashboard") {

            dashboardView.classList.add("active");

        }

    });

});


continueButton.addEventListener("click", () => {

    welcomeScreen.style.display = "none";
    dashboardView.classList.add("active");

});