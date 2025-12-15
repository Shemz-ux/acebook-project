const mongoose = require("mongoose");
const User = require("../models/user"); //calling user model
const Post = require("../models/post"); 
const Comment = require("../models/comment");
const {connectToDatabase} = require("../db/db") //calling existing database connection
require("dotenv").config();
const bcrypt = require("bcrypt");

const seed = async() => {
    try {
        await connectToDatabase(); //connects to mongodb
        console.log("Connected to MongoDB successfully");

        //Deletes old data completely
        await Post.deleteMany({});
        await User.deleteMany({});
        await Comment.deleteMany({});

        //create unique object ids for users so we can connect post and user together
        const userId1 = new mongoose.Types.ObjectId();
        const userId2 = new mongoose.Types.ObjectId();
        const userId3 = new mongoose.Types.ObjectId();
        const userId4 = new mongoose.Types.ObjectId();
        const userId5 = new mongoose.Types.ObjectId();
        const userId6 = new mongoose.Types.ObjectId();
        const userId7 = new mongoose.Types.ObjectId();
        const userId8 = new mongoose.Types.ObjectId();
        const userId9 = new mongoose.Types.ObjectId();
        const userId10 = new mongoose.Types.ObjectId();
        const userId11 = new mongoose.Types.ObjectId();
        const userId12 = new mongoose.Types.ObjectId();
    

        // Create users
        const users = [
        {
            _id: userId1,
            username: 'hemingwayernest',
            email: 'ernesthemingway@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Ernest',
            last_name: 'Hemingway',
            dob: '1899-07-21',
            profile_picture: 'https://media.wbur.org/wp/2018/08/0806_hemingway-1000x709.jpg',
            bio: 'Writer & Wandarer. Here for the stories.',
            friends: [userId5, userId7, userId8, userId9, userId10], 
            friend_requests_received: [
                {
                    senderId: userId2,
                    username: 'falling-apple',
                    timestamp: Date.now()
                }
            ],
            friend_requests_sent: [
                {
                    receiverId: userId3,
                    username: 'the-nighthawk',
                    timestamp: Date.now()
                }
            ]
        },
        {
            _id: userId2,
            username: 'falling-apple',
            email: 'isaacnewton@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Isaac',
            last_name: 'Newton',
            dob: '1643-04-01',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/f/f7/Portrait_of_Sir_Isaac_Newton%2C_1689_%28brightened%29.jpg',
            bio: 'Discovering gravity so you don\'t have to.',
            friends: [userId4, userId6], 
            friend_requests_sent: [
                {
                    receiverId: userId1,
                    username: 'hemingwayernest',
                    timestamp: Date.now()
                }
            ]
        },
        {
            _id: userId3,
            username: 'the-nighthawk',
            email: 'edhopper@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Edward',
            last_name: 'Hopper',
            dob: '1882-07-22',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Edward_Hopper%2C_New_York_artist_LCCN2016871478_%28cropped%29.jpg',
            bio: 'If you could say it in words there would be no reason to paint...',
            friends: [userId2, userId5, userId6, userId7, userId8, userId9, userId10], 
            friend_requests_received: [
                {
                    senderId: userId1,
                    username: 'hemingwayernest',
                    timestamp: Date.now()
                }
            ]
        },
        {
            _id: userId4,
            username: 'alexandergbell',
            email: 'agb@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Alexander',
            last_name: 'Bell',
            dob: '1847-03-03',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/7/71/Alexander_Graham_Bell_in_colors.jpg',
            bio: 'I\'m the one who made prank calls possible.',
            friends: [userId3, userId1, userId2]
        },
        {
            _id: userId5,
            username: 'salvadali',
            email: 'salvadordali@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Salvador',
            last_name: 'Dali',
            dob: '1904-05-11',
            profile_picture: 'https://cdn.britannica.com/28/159728-050-43E297D9/salvador-dali-with-ocelot-1965.jpg',
            bio: 'The only difference between Dali and a crazy person is that Dali is not crazy!',
            friends: [userId3, userId6, userId10]
        },
        {
            _id: userId6,
            username: 'ildefonscerda',
            email: 'ildefonscerda@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Ildefons',
            last_name: 'Cerdà',
            dob: '1815-12-23',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Ildefons_Cerdá_%281878%29.jpg',
            bio: 'Urban planner and civil engineer. You\'re welcome, Barcelona.',
            friends: [userId3, userId5, userId2]
        },
        {
            _id: userId7,
            username: 'jimmystewart',
            email: 'jamesstewart@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'James',
            last_name: 'Stewart',
            dob: '1908-05-20',
            profile_picture: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTp3xSIvTx_33QsVZcWEoP0lKGIOxAF3hnqvg&s',
            bio: 'Actor | Pilot | American Classic',
            friends: [userId3, userId6, userId1]
        },
        {
            _id: userId8,
            username: 'gracekelly',
            email: 'gracekelly@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Grace',
            last_name: 'Kelly',
            dob: '1929-11-12',
            profile_picture: 'https://m.media-amazon.com/images/M/MV5BMGU3YzE0YWUtYzlkMy00MmNmLThjM2UtNTEzY2RmNmM5NjU1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
            bio: 'Golden Age Actress -> Princess of Monaco',
            friends: [userId7, userId1, userId3]
        },
        {
            _id: userId9,
            username: 'carygrant',
            email: 'carygrant@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Cary',
            last_name: 'Grant',
            dob: '1904-01-18',
            profile_picture: 'https://cdn.britannica.com/85/66285-050-EDCFC25A/Cary-Grant-1959.jpg',
            bio: 'I acted like Cary Grant for years. One day, I became him.',
            friends: [userId3, userId7, userId8, userId10]
        },
        {
            _id: userId10,
            username: 'audreyhepburn',
            email: 'audreyhepburn@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Audrey',
            last_name: 'Hepburn',
            dob: '1929-05-04',
            profile_picture: 'https://cdn.britannica.com/32/68032-050-26C49C30/Audrey-Hepburn-1955.jpg',
            bio: 'Actress - Humanitarian - Style Icon',
            friends: [userId1, userId3, userId7, userId8, userId9]
        },
        {
            _id: userId11,
            username: 'thekingofcool',
            email: 'deanmartin@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Dean',
            last_name: 'Martin',
            dob: '1917-06-07',
            profile_picture: 'https://www.civictheatre.ie/wp-content/uploads/2024/11/Dean-m.jpg',
            bio: 'I sing a little, smile a lot, and the rest is martinis.',
            friends: [userId1, userId3, userId5, userId7, userId8, userId9, userId10]
        },
        {
            _id: userId12,
            username: 'brotherray',
            email: 'raycharles@email.com',
            password: await bcrypt.hash("password123", 10),
            first_name: 'Ray',
            last_name: 'Charles',
            dob: '1930-09-23',
            profile_picture: 'https://d1esuhdk2480pn.cloudfront.net/c/10257-medium_zoomcrop/ray-charles-albums.jpg',
            bio: 'I just play what I feel. If you feel it too, we\'re already friends',
            friends: [userId11, userId10, userId8, userId5]
        }
    ];

        await User.insertMany(users);
        console.log("Seed users created");


        //Create post ids - only done for hemingway
        const hemingwayPostId1 = new mongoose.Types.ObjectId();
        const hemingwayPostId2 = new mongoose.Types.ObjectId();

        //Create posts linked to users
        const posts = [

            { caption: 'La Sagrada Familia. I remember when construction had just begun. To think next year it will be completed.', image: 'https://lp-cms-production.imgix.net/2025-02/shutterstock2165020171.jpg?auto=format,compress&q=72&fit=crop', likes: 3, likedBy: [userId2, userId3, userId4], comments: 2, created_at: new Date(), createdBy: userId6 },

            { caption: 'Not many knows how my original telephone worked. When one speaks against a thin diaphragm, it vibrates in sympathy with the sounds of the voice. These vibrations produce corresponding electrical undulations in the circuit, which travel along the wire to a distant receiver. There, a second diaphragm is set into vibration, reproducing the speech itself. The result? Speech conveyed over distance as though the speaker were present beside you.', image: 'https://images-cdn.bridgemanimages.com/api/1.0/image/150.XXX.5978680.7055475/865616.jpg', likes: 1, likedBy: [userId2], comments: 1, created_at: new Date(), createdBy: userId4 },
        
            { _id: hemingwayPostId1, caption: 'My book \'The Old Man and the Sea\' is a testament to determination and the indomitable human spirit. Old, Cuban fisherman Santiago hasn\'t caught a fish in 80 days, other fishermen believe he is bad luck. Determined to get through this rut he sets off on his skiff out to sea and doesn\'t return until he gets a catch. After following a marlin for days he finally realises his goal and begins his return with the marlin strapped in. During his return the marlin is eaten by a series of sharks he attempts to fight off. Upon his return, despite losing the marlin he is satisfied as he refused to give in and give up who he is. In this very book I said "But man is not made for defeat. A man can be destroyed but never defeated".', image: 'https://ernesthemingway-theoldmanandthesea.weebly.com/uploads/4/7/8/9/47894285/4353679_orig.jpg', likes: 2, likedBy: [userId2, userId3], comments: 2, created_at: new Date(), createdBy: userId1 }, 
        
            { caption: 'Summer Evening (1947). People often ask where I get my inspiration from, to them I say that my inspiration is found in everyday life. My aim is to show what is more often not shown.', image: 'https://arthive.com/res/media/img/oy800/work/2f1/61775@2x.jpg', likes: 2, likedBy: [userId1, userId2], comments: 1, created_at: new Date(), createdBy: userId3 },
        
            { caption: 'Ahoy! To everyone except Edison...', image: 'https://dailycitizen.focusonthefamily.com/wp-content/uploads/2024/09/GettyImages-615294162-scaled-1.jpg', likes: 2, likedBy: [userId1, userId5], comments: 2, created_at: new Date(), createdBy: userId4 },
        
            { caption: 'The Metamorphosis of Narcissus, 1937.', image: 'https://media.tate.org.uk/art/images/work/T/T02/T02343_10.jpg', likes: 3, likedBy: [userId2, userId3, userId6], comments: 2, created_at: new Date(), createdBy: userId5 },
        
            { caption: 'Throwback to my days as a Major', image: 'https://warfarehistorynetwork.com/wp-content/uploads/208-PU-192H-9.jpg', likes: 2, likedBy: [userId1, userId9], comments: 1, created_at: new Date(), createdBy: userId7 },
            
            { caption: 'Vegas, I\'m coming!', image: 'https://flashbak.com/wp-content/uploads/2018/10/LasVegas1960s-.jpg', likes: 4, likedBy: [userId11, userId10, userId9, userId8, userId1], comments: 3, created_at: new Date(), createdBy: userId11 },
            
            { caption: 'As the lyric goes: "You\'ve either got or you haven\'t got style."', image: 'https://images.wsj.net/im-941863?width=1280&size=1', likes: 4, likedBy: [userId3, userId7, userId8, userId10], comments: 2, created_at: new Date(), createdBy: userId9 },
        
            { caption: 'One of my masterpieces. Nighthawks (1942).', image: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Nighthawks_by_Edward_Hopper_1942.jpg', likes: 3, likedBy: [userId1, userId2, userId4], comments: 1, created_at: new Date(), createdBy: userId3 },

            { caption: 'Tonights venue...', image: 'https://media-cdn.tripadvisor.com/media/photo-m/1280/28/5d/d8/08/the-signature-yamaha.jpg', likes: 2, likedBy: [userId11, userId10], comments: 1, created_at: new Date(), createdBy: userId12 },
        
            { caption: 'Barcelona, my greatest accomplishment. Like Hippodamus of Miletus before me, I was born to be an urban planner. The layout of a city is much more than convenience or cost; it is about making sure that fresh air and sunlight can permeate every street and every corner of the city, it is about allowing nature and industry to coexist under the same roof that we call the sky.', image: 'https://cotown.com/assets/img/rental-in-l-eixample-1280.jpeg', likes: 5, likedBy: [userId1, userId3, userId2, userId4, userId5], comments: 4, created_at: new Date(), createdBy: userId6 },

            { caption: 'Behind the scenes...', image: 'https://64.media.tumblr.com/846766990e4a15a24969eb8357142e92/00b20c581c9734c1-b9/s1280x1920/f6690eeccba74b162338312f527376f7f6491180.jpg', likes: 3, likedBy: [userId7, userId8, userId9], comments: 2, created_at: new Date(), createdBy: userId10 },

            { _id: hemingwayPostId2, caption: 'I once survived 2 plane crashes just days apart. After the second everybody believed me to be dead. Days later, I emerge with nothing but the clothes on my back, a bottle of gin and some bananas I picked along the way. That is adventure.', image: 'https://www.britishempire.co.uk/images2/hemingwaycrash.jpg', likes: 1, likedBy: [userId3], comments: 1, created_at: new Date(), createdBy: userId1 },
    
            { caption: 'Breakfast in the heart of Monaco', image: 'https://pbs.twimg.com/media/F7w86m8XMAAIXoI.jpg:large', likes: 4, likedBy: [userId7, userId9, userId10, userId3], comments: 3, created_at: new Date(), createdBy: userId8 },
        
            { caption: 'Paris Antics.', image: 'https://somethingcurated.com/wp-content/uploads/2024/01/102700561_2656749914568928_7635283643379492977_n-1009x1500.jpeg', likes: 2, likedBy: [userId1, userId4], comments: 1, created_at: new Date(), createdBy: userId5 },
        
        ];

        await Post.insertMany(posts);
        console.log('Seed posts created');



        //create comments
        const comments = [
            //comments for hemmingway
            {post_id: hemingwayPostId1, text: 'Such a powerful message — the journey and resilience matter more than the result.', author: userId4, likedBy: [userId1]},
            {post_id: hemingwayPostId1, text: 'This story always reminds me that true victory is in refusing to give up, no matter the outcome.', author: userId5, likedBy: [userId1]},
            {post_id: hemingwayPostId2, text: 'The man, the myth and the legend.', author: userId4, likedBy: [userId1]}      
        ]

        await Comment.insertMany(comments);

        process.exit(0);    //exits the script successfully
        
    } catch (err) {
        console.error(err); //print the seeding error
        process.exit(1)
    }
}

seed();