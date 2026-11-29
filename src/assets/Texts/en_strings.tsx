


export const strings = {
    menus: {
// =========================
//      MARKETPLACE
// =========================
        marketplace: {
            large_button: {
                description: "Xbox LIVE Marketplace is your one-stop for great content from Xbox LIVE. Get playable game demos, trailers, game content, and videos, all from the comfort of your living room. Sign in and take a look!"
            },
            join_xbl: {
                description: "Xbox LIVE Marketplace is your one-stop for great content from Xbox LIVE. Get playable game demos, trailers, game content, and videos, all from the comfort of your living room. Sign in and take a look!"
            },
        },

// =========================
//        XBOX LIVE
// =========================
        xbox_live: {
            profile_card: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            messages: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            friends: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            chat_and_im: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            live_button: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            disc_drive: {
                description: "Insert a game, DVD, or CD."
            }

        },
// =========================
//         GAMES
// =========================
        games: {
            profile_card: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            games_library: {
                title: <p>Play games on your console.</p>,
                description: <ul style={{marginTop: "-0.25vh"}}>
                    <li>Demos</li>
                    <li>Xbox Originals</li>
                    <li>XNA Creators Club</li>
                    <li>Xbox LIVE Arcade</li>
                </ul>
            },
            achievements: {
                description: "Track your gaming accomplishments."
            },
            played_games: {
                description: "Review your game history."
            },
            disc_drive: {
                description: "Insert a game, DVD, or CD."
            }
        },
        games$games_library: {
            xbox_live_btn: {

            },
            my_games: {
                title: "My Games",
                description: (count: number) => `You have ${count} games on your console. Select this option to play a game now.`
            },
            last_played_game: {
                title: "Last Played Game"
            },
            friends_playing_now: {
                title: "Friends Playing Now",
                description: "You have no friends online playing games."
            },
            game_store: {
                title: "Download Games",
                description: "Choose from a variety of games, including Xbox LIVE Arcade, Xbox Originals, demos, and more. Connect to Xbox LIVE to download games."
            },
            manage_library: {
                title: "Manage Library",
                description: "Configure your local game library, including:",
                description2: <ul>
                    <li>Add and Remove Games from your library, directly from your Xbox 360 storage devices</li>
                    <li>Manage category tags to categorize your game titles</li>
                </ul>
            },
            // auto_downloads: {
            //     title: "Auto Downloads",
            //     description: "Automatically download free trial versions of new Xbox LIVE Arcade games as they become available."
            // }
        },
// =========================
//          MEDIA
// =========================
        media: {
            profile_card: {
                title: "Xbox LIVE",
                description: "Games. Tournaments. Entertainment. All the rewards. Endless possibilities. What are you waiting for?",
            },
            music: {
                description: "Turn your Xbox 360 into a music player."
            },
            pictures: {
                description: "Show pictures on your TV."
            },
            videos: {
                description: "Watch videos, movies, TV shows, and more."
            },
            video_store: {
                description: "Get the latest in videos and entertainment from Xbox LIVE Marketplace."
            },
            media_center: {
                description: "Connect or set up Media Center Extender.",
                list: <ul style={{marginTop: "-0.25vh"}}>
                    <li>Live & recorded TV</li>
                    <li>On-demand movies</li>
                    <li>Music and photos</li>
                </ul>,
            },
            disc_drive: {
                description: "Insert a game, DVD, or CD."
            }
        },
// =========================
//        SETTINGS
// =========================
        settings: {
            console_settings: {
                title: "Edit your Xbox 360 system settings, including:",
                list: <ul>
                    <li>Display</li>
                    <li>Audio</li>
                    <li>Language</li>
                    <li>and more</li>
                </ul>,
            },
            family_settings: {
                description: "Protect younger family members by customizing content, communications, and online interactions. Adjust settings on the console or at the individual profile level."
            },
            memory: {
                description: "Move or delete saved games, profiles, and other items on Xbox 360 storage devices."
            },
            network: {
                description: "Connect your console to your home network or Xbox LIVE. Set up wireless network connections and test network settings."
            },
            computers: {
                description1: <p style={{marginBottom: "3.5vh"}}>Manage your connection to a Media Center PC.</p>,
                description2: "To connect to a PC running media sharing software, go to Media and select Music, Pictures, or Video. If a media source is already selected, select X to change to a different PC or device."
            },
            vision: {
                description: "Change the settings for your Xbox LIVE Vision camera."
            },
            initial_setup: {
                description: "Run the system setup that launched the first time you started the console."
            }
        },
        settings$display: {
            display_settings: {
                title: "Current Setting",
                resolution: `${window.innerHeight}p`,
                ratio: window.innerHeight < window.innerWidth ? "Widescreen" : "Normal",
                reference_level: "Standard",
                gap: <ul></ul>,
                description: "Change your display output settings. Display settings include screen size, output mode, and HDTV.",
            },
        }
    },
}