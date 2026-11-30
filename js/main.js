document.addEventListener("DOMContentLoaded", () => {
  /*
    ============================================================
    PROJECTS
    ============================================================

    Add a new project by copying one object and changing:

    image:
      The path to the image inside assets/projects/

    title_en:
      English project title

    title_dk:
      Danish project title

    description_en:
      Optional English description or role

    description_dk:
      Optional Danish description or role

    url:
      Steam, YouTube, itch.io, website, trailer, etc.

    featured:
      true means the project is shown before projects marked false
  */

  const PROJECTS = [
    {
      image: "assets/projects/hercules-fandub.jpg",
      title_en: "Hercules – Full Movie Fandub",
      title_dk: "Hercules – fuld film-fandub",
      description_en: "Singing voice of Hercules",
      description_dk: "Hercules' sangstemme",
      url: "https://www.youtube.com/channel/UCdM73NznlUV59SyXmBtmNIw",
      featured: true
    },
    {
      image: "assets/projects/undertale-flowey.jpg",
      title_en: "Omega Flowey Boss Fight – Undertale",
      title_dk: "Omega Flowey Boss Fight – Undertale",
      description_en: "Personal fandub project",
      description_dk: "Eget fandubprojekt",
      url: "https://www.youtube.com/watch?v=GRsfJYKtVrs",
      featured: true
    },
    {
      image: "assets/projects/portal-2.jpg",
      title_en: "GLaDOS Awakens – Portal 2",
      title_dk: "GLaDOS Awakens – Portal 2",
      description_en: "Personal fandub project",
      description_dk: "Eget fandubprojekt",
      url: "https://www.youtube.com/watch?v=FFZSa03TBag",
      featured: true
    },
    {
      image: "assets/projects/batman-scarecrow.jpg",
      title_en: "Scarecrow Fandub – Batman: Arkham Knight",
      title_dk: "Scarecrow-fandub – Batman: Arkham Knight",
      description_en: "Personal fandub project",
      description_dk: "Eget fandubprojekt",
      url: "https://www.youtube.com/watch?v=4qcWle20Aw8",
      featured: true
    },
    {
      image: "assets/projects/dark-of-the-night.jpg",
      title_en: "In the Dark of the Night – Anastasia",
      title_dk: "In the Dark of the Night – Anastasia",
      description_en: "Vocal cover",
      description_dk: "Sangcover",
      url: "https://www.youtube.com/watch?v=_gv5U__9JGU",
      featured: false
    },
    {
      image: "assets/projects/mulan-cover.jpg",
      title_en: "I'll Make a Man Out of You – Mulan",
      title_dk: "I'll Make a Man Out of You – Mulan",
      description_en: "Vocal cover",
      description_dk: "Sangcover",
      url: "https://www.youtube.com/watch?v=tGROBreQfA0",
      featured: false
    },
    {
      image: "assets/projects/friend-like-me.jpg",
      title_en: "Friend Like Me – Aladdin",
      title_dk: "Friend Like Me – Aladdin",
      description_en: "Vocal cover",
      description_dk: "Sangcover",
      url: "https://www.youtube.com/watch?v=5Vk3CVfA2Ic",
      featured: false
    }
  ];

  const PROJECT_COLLAPSE_LIMIT = 6;

  let currentLanguage = getStoredLanguage();
  let projectsExpanded = false;

  /*
    ============================================================
    HELPERS
    ============================================================
  */

  function getStoredLanguage() {
    try {
      const storedLanguage = localStorage.getItem("mn_lang");

      if (storedLanguage === "en" || storedLanguage === "dk") {
        return storedLanguage;
      }
    } catch (error) {
      console.warn("Language preference could not be read.", error);
    }

    return "en";
  }

  function storeLanguage(lang) {
    try {
      localStorage.setItem("mn_lang", lang);
    } catch (error) {
      console.warn("Language preference could not be saved.", error);
    }
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "0:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  }

  function safeText(value) {
    return String(value ?? "");
  }

  /*
    ============================================================
    LANGUAGE TOGGLE
    ============================================================
  */

  const languageButtons = document.querySelectorAll(".lang-btn");

  function setLanguage(lang) {
    if (!translations[lang]) {
      return;
    }

    currentLanguage = lang;
    storeLanguage(lang);
    applyTranslations(lang);

    languageButtons.forEach((button) => {
      button.classList.toggle(
        "active",
        button.getAttribute("data-lang") === lang
      );
    });

    renderProjects();
    updateProjectToggleText();
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedLanguage = button.getAttribute("data-lang");
      setLanguage(selectedLanguage);
    });
  });

  /*
    ============================================================
    SMOOTH SCROLL AND ACTIVE NAVIGATION
    ============================================================
  */

  const navigationLinks = document.querySelectorAll(".nav-link");
  const pageSections = document.querySelectorAll("section[id]");
  const siteHeader = document.querySelector(".site-header");

  navigationLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetSelector = link.getAttribute("href");

      if (!targetSelector || !targetSelector.startsWith("#")) {
        return;
      }

      const target = document.querySelector(targetSelector);

      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  });

  function updateActiveNavigation() {
    const scrollPosition = window.scrollY;
    const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;

    let currentSectionId = "home";

    pageSections.forEach((section) => {
      const sectionTop =
        section.getBoundingClientRect().top + window.scrollY;

      if (scrollPosition >= sectionTop - headerHeight - 80) {
        currentSectionId = section.id;
      }
    });

    navigationLinks.forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${currentSectionId}`
      );
    });
  }

  window.addEventListener("scroll", updateActiveNavigation, {
    passive: true
  });

  /*
    ============================================================
    DEMO AUDIO PLAYER
    ============================================================
  */

  const audioPlayer = document.getElementById("demoPlayer");
  const demoPlayers = document.querySelectorAll(".demo-player");

  let activeDemo = null;

  function updateDemoProgressStyle(demo, progressValue) {
    const progressInput = demo.querySelector(".demo-progress");

    if (!progressInput) {
      return;
    }

    const clampedValue = Math.min(
      100,
      Math.max(0, Number(progressValue) || 0)
    );

    progressInput.style.setProperty(
      "--progress",
      `${clampedValue}%`
    );
  }

  function setDemoPlayingState(demo, isPlaying) {
    if (!demo) {
      return;
    }

    const icon = demo.querySelector(".demo-play-icon");
    const button = demo.querySelector(".demo-play-button");
    const title =
      demo.querySelector(".demo-player-title")?.textContent ||
      "demo";

    demo.classList.toggle("is-playing", isPlaying);

    if (icon) {
      icon.textContent = isPlaying ? "❚❚" : "▶";
    }

    if (button) {
      button.setAttribute(
        "aria-label",
        isPlaying
          ? `Pause ${title}`
          : `Play ${title}`
      );
    }
  }

  function resetDemoDisplay(demo) {
    if (!demo) {
      return;
    }

    const currentTimeElement =
      demo.querySelector(".demo-current-time");

    const progressInput =
      demo.querySelector(".demo-progress");

    if (currentTimeElement) {
      currentTimeElement.textContent = "0:00";
    }

    if (progressInput) {
      progressInput.value = "0";
    }

    updateDemoProgressStyle(demo, 0);
    setDemoPlayingState(demo, false);
  }

  function loadDemo(demo) {
    if (!audioPlayer || !demo) {
      return;
    }

    const audioSource = demo.getAttribute("data-audio");

    if (!audioSource) {
      return;
    }

    if (activeDemo && activeDemo !== demo) {
      resetDemoDisplay(activeDemo);
    }

    activeDemo = demo;
    audioPlayer.src = audioSource;
    audioPlayer.load();
  }

  async function toggleDemo(demo) {
    if (!audioPlayer || !demo) {
      return;
    }

    if (activeDemo !== demo) {
      loadDemo(demo);

      try {
        await audioPlayer.play();
        setDemoPlayingState(demo, true);
      } catch (error) {
        setDemoPlayingState(demo, false);
        console.warn("The demo could not be played.", error);
      }

      return;
    }

    if (audioPlayer.paused) {
      try {
        await audioPlayer.play();
        setDemoPlayingState(demo, true);
      } catch (error) {
        setDemoPlayingState(demo, false);
        console.warn("The demo could not be played.", error);
      }
    } else {
      audioPlayer.pause();
      setDemoPlayingState(demo, false);
    }
  }

  if (audioPlayer && demoPlayers.length > 0) {
    demoPlayers.forEach((demo) => {
      const playButton =
        demo.querySelector(".demo-play-button");

      const progressInput =
        demo.querySelector(".demo-progress");

      const audioSource = demo.getAttribute("data-audio");

      if (audioSource) {
        const metadataAudio = new Audio();
        metadataAudio.preload = "metadata";
        metadataAudio.src = audioSource;

        metadataAudio.addEventListener("loadedmetadata", () => {
          const durationElement =
            demo.querySelector(".demo-duration");

          if (durationElement) {
            durationElement.textContent =
              formatTime(metadataAudio.duration);
          }
        });
      }

      if (playButton) {
        playButton.addEventListener("click", () => {
          toggleDemo(demo);
        });
      }

      if (progressInput) {
        progressInput.addEventListener("input", () => {
          const progressValue =
            Number(progressInput.value);

          updateDemoProgressStyle(demo, progressValue);

          if (
            activeDemo === demo &&
            Number.isFinite(audioPlayer.duration) &&
            audioPlayer.duration > 0
          ) {
            audioPlayer.currentTime =
              (progressValue / 100) *
              audioPlayer.duration;
          }
        });
      }

      updateDemoProgressStyle(demo, 0);
    });

    audioPlayer.addEventListener("loadedmetadata", () => {
      if (!activeDemo) {
        return;
      }

      const durationElement =
        activeDemo.querySelector(".demo-duration");

      if (durationElement) {
        durationElement.textContent =
          formatTime(audioPlayer.duration);
      }
    });

    audioPlayer.addEventListener("timeupdate", () => {
      if (!activeDemo) {
        return;
      }

      const currentTimeElement =
        activeDemo.querySelector(".demo-current-time");

      const durationElement =
        activeDemo.querySelector(".demo-duration");

      const progressInput =
        activeDemo.querySelector(".demo-progress");

      if (currentTimeElement) {
        currentTimeElement.textContent =
          formatTime(audioPlayer.currentTime);
      }

      if (
        durationElement &&
        Number.isFinite(audioPlayer.duration)
      ) {
        durationElement.textContent =
          formatTime(audioPlayer.duration);
      }

      if (
        progressInput &&
        Number.isFinite(audioPlayer.duration) &&
        audioPlayer.duration > 0
      ) {
        const progress =
          (audioPlayer.currentTime /
            audioPlayer.duration) *
          100;

        progressInput.value = String(progress);
        updateDemoProgressStyle(activeDemo, progress);
      }
    });

    audioPlayer.addEventListener("play", () => {
      if (activeDemo) {
        setDemoPlayingState(activeDemo, true);
      }
    });

    audioPlayer.addEventListener("pause", () => {
      if (activeDemo) {
        setDemoPlayingState(activeDemo, false);
      }
    });

    audioPlayer.addEventListener("ended", () => {
      if (!activeDemo) {
        return;
      }

      resetDemoDisplay(activeDemo);
      audioPlayer.currentTime = 0;
    });

    audioPlayer.addEventListener("error", () => {
      if (activeDemo) {
        setDemoPlayingState(activeDemo, false);
      }

      console.warn(
        "An audio file could not be loaded. Check the path in data-audio."
      );
    });
  }

  /*
    ============================================================
    SELECTED WORK
    ============================================================
  */

  const projectCatalog =
    document.getElementById("projectCatalog");

  const projectGrid =
    document.getElementById("projectGrid");

  const projectFade =
    document.getElementById("projectFade");

  const projectToggle =
    document.getElementById("projectToggle");

  function updateProjectToggleText() {
    if (!projectToggle) {
      return;
    }

    const textElement =
      projectToggle.querySelector(".project-toggle-text");

    if (!textElement) {
      return;
    }

    const dictionary = translations[currentLanguage];

    textElement.textContent = projectsExpanded
      ? dictionary["work.toggle.less"]
      : dictionary["work.toggle.more"];
  }

  function setProjectCatalogState(expanded) {
    projectsExpanded = expanded;

    if (!projectCatalog) {
      return;
    }

    projectCatalog.classList.toggle(
      "is-expanded",
      expanded
    );

    projectCatalog.classList.toggle(
      "is-collapsed",
      !expanded
    );

    if (projectToggle) {
      projectToggle.setAttribute(
        "aria-expanded",
        expanded ? "true" : "false"
      );
    }

    updateProjectToggleText();
  }

  function updateProjectToggleVisibility() {
    const toggleIsNeeded =
      PROJECTS.length > PROJECT_COLLAPSE_LIMIT;

    if (projectToggle) {
      projectToggle.hidden = !toggleIsNeeded;
    }

    if (projectFade) {
      projectFade.hidden = !toggleIsNeeded;
    }

    if (!toggleIsNeeded) {
      setProjectCatalogState(true);
    }
  }

  function createProjectCard(project) {
    const languageIsDanish =
      currentLanguage === "dk";

    const title = languageIsDanish
      ? project.title_dk || project.title_en
      : project.title_en || project.title_dk;

    const description = languageIsDanish
      ? project.description_dk || project.description_en
      : project.description_en || project.description_dk;

    const viewText =
      translations[currentLanguage]["work.view"];

    const card = document.createElement("article");
    card.className = "project-card";

    const link = document.createElement("a");
    link.className = "project-link";
    link.href = project.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute(
      "aria-label",
      `${viewText}: ${safeText(title)}`
    );

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "project-image";

    const image = document.createElement("img");
    image.src = project.image;
    image.alt = safeText(title);
    image.loading = "lazy";

    image.addEventListener("error", () => {
      imageWrapper.classList.add("image-missing");
      image.remove();
    });

    const overlay = document.createElement("div");
    overlay.className = "project-overlay";

    const overlayText = document.createElement("span");
    overlayText.className = "project-overlay-text";
    overlayText.textContent = `${viewText} ↗`;

    overlay.appendChild(overlayText);
    imageWrapper.appendChild(image);
    imageWrapper.appendChild(overlay);

    const body = document.createElement("div");
    body.className = "project-body";

    const heading = document.createElement("h3");
    heading.className = "project-title";
    heading.textContent = safeText(title);

    body.appendChild(heading);

    if (description) {
      const descriptionElement =
        document.createElement("p");

      descriptionElement.className =
        "project-description";

      descriptionElement.textContent =
        safeText(description);

      body.appendChild(descriptionElement);
    }

    link.appendChild(imageWrapper);
    link.appendChild(body);
    card.appendChild(link);

    return card;
  }

  function renderProjects() {
    if (!projectGrid) {
      return;
    }

    projectGrid.innerHTML = "";

    const sortedProjects = [...PROJECTS].sort(
      (projectA, projectB) =>
        Number(Boolean(projectB.featured)) -
        Number(Boolean(projectA.featured))
    );

    sortedProjects.forEach((project) => {
      projectGrid.appendChild(
        createProjectCard(project)
      );
    });

    updateProjectToggleVisibility();
  }

  if (projectToggle) {
    projectToggle.addEventListener("click", () => {
      setProjectCatalogState(!projectsExpanded);
    });
  }

  /*
    ============================================================
    INITIALISE PAGE
    ============================================================
  */

  setLanguage(currentLanguage);
  setProjectCatalogState(false);
  renderProjects();
  updateActiveNavigation();
});
