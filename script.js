document.addEventListener("DOMContentLoaded", function () {
  const searchButton = document.getElementById("search-btn");
  const inputField = document.getElementById("input-field");
  const stats = document.querySelector(".stats");
  const easy = document.querySelector(".easy-prog");
  const medium = document.querySelector(".medium-prog");
  const hard = document.querySelector(".hard-prog");
  const easyLevel = document.querySelector("#easy-level");
  const mediumLevel = document.querySelector("#medium-level");
  const hardLevel = document.querySelector("#hard-level");
  const cards = document.querySelector(".cards");

  // now check valid username or not that will return true or false based on a regex
  function isValidUsername(username) {
    if (username.trim() === "") {
      alert("Please enter a username.");
      return false;
    }
    const regex = /^[a-zA-Z0-9_]+$/;
    if (!regex.test(username)) {
      alert("Invalid username");
    }
    return regex.test(username);
  }

  async function fetchUserData(username) {
    try {
      searchButton.textContent = "Searching...";
      searchButton.disabled = true;

      const proxyUrl='https://cors-anywhere.herokuapp.com/'
      const targetUrl = 'https://leetcode.com/graphql/';
    //   yahan pe leet code ka url access denied hora tha isliye hum ek hacking technique b skte he ki use krre he 
    //  ek proxyURl set krkre jo proxyUrl he wo call hoga then erase hoke targetUrl call ho jayega concat k wajha se
    // `https://cors-anywhere.herokuapp.com/`+ `https://leetcode.com/graphql/`;
      const myHeader = new Headers();
      myHeader.append("Content-Type", "application/json");
      const graphqlQuery = JSON.stringify({
        query:
          "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
        variables: { username: `${username}` }
      });

      const requestOptions = {
        method: "POST",
        headers: myHeader,
        body: graphqlQuery,
        redirect: "follow",
      };
      const response = await fetch(proxyUrl+targetUrl, requestOptions);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const parseData = await response.json();
      console.log("Logging data:", parseData);

    //   ==data mera call ho chuka he ab is data ko UI me call karwna he to uske liye hum function create 
    // karenge usko yahan defined kar denge
      displayUserData(parseData, username);
      
    } catch (error) {
      stats.innerHTML = "No Data Found.";
    } finally {
      searchButton.textContent = "Search";
      searchButton.disabled = false;
    }
  }
    function displayUserData(parseData) {
    const allQuestionsCount = parseData.data.allQuestionsCount[0].count;
    const totalEasy = parseData.data.allQuestionsCount[1].count;
    const totalMedium = parseData.data.allQuestionsCount[2].count;
    const totalHard = parseData.data.allQuestionsCount[3].count;

    const totalSolved = parseData.data.matchedUser.submitStats.acSubmissionNum[0].count;
    const easySolved = parseData.data.matchedUser.submitStats.acSubmissionNum[1].count;
    const mediumSolved = parseData.data.matchedUser.submitStats.acSubmissionNum[2].count;
    const hardSolved = parseData.data.matchedUser.submitStats.acSubmissionNum[3].count;

    updateProgressBar(easySolved, totalEasy, easyLevel, easy);
    updateProgressBar(mediumSolved, totalMedium, mediumLevel, medium);
    updateProgressBar(hardSolved, totalHard, hardLevel, hard);

    //isko last me hum create kiye he but due to parse daa isko isi function k under call krna 
    // he taki data call ho jaye aur uske baad hi ye function call ho
    const cardData = [
      { level: "overall-submission", value: parseData.data.matchedUser.submitStats.acSubmissionNum[0].submissions },
      { level: "easy-submission", value: parseData.data.matchedUser.submitStats.acSubmissionNum[1].submissions },
      { level: "medium-submission", value: parseData.data.matchedUser.submitStats.acSubmissionNum[2].submissions },
      { level: "hard-submission", value: parseData.data.matchedUser.submitStats.acSubmissionNum[3].submissions }
    ];
    console.log("cardData:", cardData);

    cards.innerHTML = cardData.map(card => `
      <div class="card">
        <h6>${card.level.replace("-", " ").toUpperCase()}</h6>
        <p>${card.value}</p>

      </div>`);

  }
  function updateProgressBar(solved, total, level, progress) {
    const progressPercentage = (solved / total) * 100;
    const progressDegree = (progressPercentage / 100) * 360;
    progress.style.setProperty("--progress-degree", `${progressDegree}%`);
    level.textContent = `${solved}/${total}`;
  }


    //  Search bar
     searchButton.addEventListener("click", function () {
    const username = inputField.value;
    console.log("username:", username);
    if (isValidUsername(username)) {
      fetchUserData(username);
    }
  });

});
