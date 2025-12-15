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
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Ernest',
            last_name: 'Hemingway',
            dob: '1899-07-21',
            profile_picture: 'https://media.wbur.org/wp/2018/08/0806_hemingway-1000x709.jpg',
            bio: 'Writer & Wandarer. Here for the stories.',
            friends: [userId4, userId6, userId7, userId8, userId9, userId10], 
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
            password: await bcrypt.hash("Password123", 10),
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
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Edward',
            last_name: 'Hopper',
            dob: '1882-07-22',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Edward_Hopper%2C_New_York_artist_LCCN2016871478_%28cropped%29.jpg',
            bio: 'If you could say it in words there would be no reason to paint...',
            friends: [userId5, userId7, userId8, userId9, userId10, userId11], 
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
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Alexander',
            last_name: 'Bell',
            dob: '1847-03-03',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/7/71/Alexander_Graham_Bell_in_colors.jpg',
            bio: 'I\'m the one who made prank calls possible.',
            friends: [userId1, userId2, userId6],
        },
        {
            _id: userId5,
            username: 'salvadali',
            email: 'salvadordali@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Salvador',
            last_name: 'Dali',
            dob: '1904-05-11',
            profile_picture: 'https://cdn.britannica.com/28/159728-050-43E297D9/salvador-dali-with-ocelot-1965.jpg',
            bio: 'The only difference between Dali and a crazy person is that Dali is not crazy!',
            friends: [userId3, userId6, userId10],
        },
        {
            _id: userId6,
            username: 'ildefonscerda',
            email: 'ildefonscerda@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Ildefons',
            last_name: 'Cerdà',
            dob: '1815-12-23',
            profile_picture: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Ildefons_Cerdá_%281878%29.jpg',
            bio: 'Urban planner and civil engineer. You\'re welcome, Barcelona.',
            friends: [userId1, userId2, userId4, userId5],
        },
        {
            _id: userId7,
            username: 'jimmystewart',
            email: 'jamesstewart@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'James',
            last_name: 'Stewart',
            dob: '1908-05-20',
            profile_picture: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTp3xSIvTx_33QsVZcWEoP0lKGIOxAF3hnqvg&s',
            bio: 'Actor | Pilot | American Classic',
            friends: [userId1, userId3, userId8, userId9, userId10, userId11, userId12],
        },
        {
            _id: userId8,
            username: 'gracekelly',
            email: 'gracekelly@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Grace',
            last_name: 'Kelly',
            dob: '1929-11-12',
            profile_picture: 'https://m.media-amazon.com/images/M/MV5BMGU3YzE0YWUtYzlkMy00MmNmLThjM2UtNTEzY2RmNmM5NjU1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
            bio: 'Golden Age Actress -> Princess of Monaco',
            friends: [userId1, userId3, userId7, userId9, userId10, userId11, userId12],
        },
        {
            _id: userId9,
            username: 'carygrant',
            email: 'carygrant@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Cary',
            last_name: 'Grant',
            dob: '1904-01-18',
            profile_picture: 'https://cdn.britannica.com/85/66285-050-EDCFC25A/Cary-Grant-1959.jpg',
            bio: 'I acted like Cary Grant for years. One day, I became him.',
            friends: [userId1, userId3, userId7, userId8, userId10, userId11, userId12],
        },
        {
            _id: userId10,
            username: 'audreyhepburn',
            email: 'audreyhepburn@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Audrey',
            last_name: 'Hepburn',
            dob: '1929-05-04',
            profile_picture: 'https://cdn.britannica.com/32/68032-050-26C49C30/Audrey-Hepburn-1955.jpg',
            bio: 'Actress - Humanitarian - Style Icon',
            friends: [userId1, userId3, userId5, userId7, userId8, userId9, userId11, userId12],
        },
        {
            _id: userId11,
            username: 'thekingofcool',
            email: 'deanmartin@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Dean',
            last_name: 'Martin',
            dob: '1917-06-07',
            profile_picture: 'https://www.civictheatre.ie/wp-content/uploads/2024/11/Dean-m.jpg',
            bio: 'I sing a little, smile a lot, and the rest is martinis.',
            friends: [userId3, userId7, userId8, userId9, userId10, userId12],
        },
        {
            _id: userId12,
            username: 'brotherray',
            email: 'raycharles@email.com',
            password: await bcrypt.hash("Password123", 10),
            first_name: 'Ray',
            last_name: 'Charles',
            dob: '1930-09-23',
            profile_picture: 'https://d1esuhdk2480pn.cloudfront.net/c/10257-medium_zoomcrop/ray-charles-albums.jpg',
            bio: 'I just play what I feel. If you feel it too, we\'re already friends',
            friends: [userId7, userId8, userId9, userId10, userId11],
        }
    ];

        await User.insertMany(users);
        console.log("Seed users created");


        //Create post ids
        const hemingwayPostId1 = new mongoose.Types.ObjectId();
        const hemingwayPostId2 = new mongoose.Types.ObjectId();
        const daliPostId1 = new mongoose.Types.ObjectId();
        const daliPostId2 = new mongoose.Types.ObjectId();
        const cerdaPostId1 = new mongoose.Types.ObjectId();
        const cerdaPostId2 = new mongoose.Types.ObjectId();
        const bellPostId1 = new mongoose.Types.ObjectId();
        const bellPostId2 = new mongoose.Types.ObjectId();
        const hopperPostId1 = new mongoose.Types.ObjectId();
        const hopperPostId2 = new mongoose.Types.ObjectId();
        const kellyPostId1 = new mongoose.Types.ObjectId();
        const hepburnPostId1 = new mongoose.Types.ObjectId();
        const grantPostId1 = new mongoose.Types.ObjectId();
        const stewartPostId1 = new mongoose.Types.ObjectId();
        const charlesPostId1 = new mongoose.Types.ObjectId();
        const martinPostId1 = new mongoose.Types.ObjectId();

        //Create posts linked to users
        const posts = [

            { _id: cerdaPostId2, caption: 'La Sagrada Familia. I remember when construction had just begun. To think next year it will be completed.', image: 'https://lp-cms-production.imgix.net/2025-02/shutterstock2165020171.jpg?auto=format,compress&q=72&fit=crop', likes: 2, likedBy: [userId1, userId4], comments: 1, created_at: new Date(), createdBy: userId6 },

            { _id: bellPostId2, caption: 'Not many knows how my original telephone worked. When one speaks against a thin diaphragm, it vibrates in sympathy with the sounds of the voice. These vibrations produce corresponding electrical undulations in the circuit, which travel along the wire to a distant receiver. There, a second diaphragm is set into vibration, reproducing the speech itself. The result? Speech conveyed over distance as though the speaker were present beside you.', image: 'https://images-cdn.bridgemanimages.com/api/1.0/image/150.XXX.5978680.7055475/865616.jpg', likes: 3, likedBy: [userId1,userId2, userId6], comments: 2, created_at: new Date(), createdBy: userId4 },
        
            { _id: hemingwayPostId2, caption: 'My book \'The Old Man and the Sea\' is a testament to determination and the indomitable human spirit. Old, Cuban fisherman Santiago hasn\'t caught a fish in 80 days, other fishermen believe he is bad luck. Determined to get through this rut he sets off on his skiff out to sea and doesn\'t return until he gets a catch. After following a marlin for days he finally realises his goal and begins his return with the marlin strapped in. During his return the marlin is eaten by a series of sharks he attempts to fight off. Upon his return, despite losing the marlin he is satisfied as he refused to give in and give up who he is. In this very book I said "But man is not made for defeat. A man can be destroyed but never defeated".', image: 'https://ernesthemingway-theoldmanandthesea.weebly.com/uploads/4/7/8/9/47894285/4353679_orig.jpg', likes: 4, likedBy: [userId4, userId6, userId7, userId10], comments: 2, created_at: new Date(), createdBy: userId1 }, 
        
            { _id: hopperPostId2, caption: 'Summer Evening (1947). People often ask where I get my inspiration from, to them I say that my inspiration is found in everyday life. My aim is to show what is more often not shown.', image: 'https://arthive.com/res/media/img/oy800/work/2f1/61775@2x.jpg', likes: 3, likedBy: [userId5, userId7, userId10], comments: 2, created_at: new Date(), createdBy: userId3 },
        
            { _id: bellPostId1, caption: 'Ahoy! To everyone except Edison...', image: 'https://dailycitizen.focusonthefamily.com/wp-content/uploads/2024/09/GettyImages-615294162-scaled-1.jpg', likes: 3, likedBy: [userId1, userId2, userId6], comments: 3, created_at: new Date(), createdBy: userId4 },
        
            { _id: daliPostId2, caption: 'The Metamorphosis of Narcissus, 1937.', image: 'https://media.tate.org.uk/art/images/work/T/T02/T02343_10.jpg', likes: 3, likedBy: [userId3, userId6, userId10], comments: 2, created_at: new Date(), createdBy: userId5 },
        
            { _id: stewartPostId1, caption: 'Throwback to my days as a Major', image: 'https://warfarehistorynetwork.com/wp-content/uploads/208-PU-192H-9.jpg', likes: 5, likedBy: [userId1, userId8, userId9, userId10, userId11], comments: 3, created_at: new Date(), createdBy: userId7 },
            
            { _id: martinPostId1, caption: 'Vegas, I\'m coming!', image: 'https://flashbak.com/wp-content/uploads/2018/10/LasVegas1960s-.jpg', likes: 4, likedBy: [userId7, userId8, userId9, userId12], comments: 2, created_at: new Date(), createdBy: userId11 },
            
            { _id: grantPostId1, caption: 'As the lyric goes: "You\'ve either got or you haven\'t got style."', image: 'https://images.wsj.net/im-941863?width=1280&size=1', likes: 5, likedBy: [userId3, userId7, userId8, userId10, userId11], comments: 3, created_at: new Date(), createdBy: userId9 },
        
            { _id: hopperPostId1, caption: 'One of my masterpieces. Nighthawks (1942).', image: 'https://upload.wikimedia.org/wikipedia/commons/a/a8/Nighthawks_by_Edward_Hopper_1942.jpg', likes: 4, likedBy: [userId1, userId5, userId7, userId10], comments: 3, created_at: new Date(), createdBy: userId3 },

            { _id: charlesPostId1, caption: 'Tonights venue...', image: 'https://media-cdn.tripadvisor.com/media/photo-m/1280/28/5d/d8/08/the-signature-yamaha.jpg', likes: 4, likedBy: [userId7, userId8, userId10, userId11], comments: 2, created_at: new Date(), createdBy: userId12 },
        
            { _id: cerdaPostId1, caption: 'Barcelona, my greatest accomplishment. Like Hippodamus of Miletus before me, I was born to be an urban planner. The layout of a city is much more than convenience or cost; it is about making sure that fresh air and sunlight can permeate every street and every corner of the city, it is about allowing nature and industry to coexist under the same roof that we call the sky.', image: 'https://cotown.com/assets/img/rental-in-l-eixample-1280.jpeg', likes: 3, likedBy: [userId1, userId4, userId5], comments: 2, created_at: new Date(), createdBy: userId6 },

            { _id: hepburnPostId1, caption: 'Behind the scenes...', image: 'https://64.media.tumblr.com/846766990e4a15a24969eb8357142e92/00b20c581c9734c1-b9/s1280x1920/f6690eeccba74b162338312f527376f7f6491180.jpg', likes: 7, likedBy: [userId1, userId3, userId7, userId8, userId9, userId11, userId12], comments: 3, created_at: new Date(), createdBy: userId10 },

            { _id: hemingwayPostId1, caption: 'I once survived 2 plane crashes just days apart. After the second everybody believed me to be dead. Days later, I emerge with nothing but the clothes on my back, a bottle of gin and some bananas I picked along the way. That is adventure.', image: 'https://www.britishempire.co.uk/images2/hemingwaycrash.jpg', likes: 5, likedBy: [userId4, userId6, userId7, userId9 ,userId10], comments: 2, created_at: new Date(), createdBy: userId1 },
    
            { _id: kellyPostId1, caption: 'Breakfast in the heart of Monaco', image: 'https://pbs.twimg.com/media/F7w86m8XMAAIXoI.jpg:large', likes: 6, likedBy: [userId1, userId7, userId9, userId10, userId11, userId12], comments: 3, created_at: new Date(), createdBy: userId8 },
        
            { _id: daliPostId1, caption: 'Paris Antics.', image: 'https://somethingcurated.com/wp-content/uploads/2024/01/102700561_2656749914568928_7635283643379492977_n-1009x1500.jpeg', likes: 3, likedBy: [userId3, userId6, userId10], comments: 2, created_at: new Date(), createdBy: userId5 },
        
        ];

        await Post.insertMany(posts);
        console.log('Seed posts created');



        //Create comments
        const comments = [
            //Comments for Ernest Hemingway
            {post_id: hemingwayPostId1, text: 'The man, the myth and the legend.', author: userId4, likedBy: [userId1, userId6]}, 
            {post_id: hemingwayPostId1, text: 'The more I hear about you the more I\'m convinced you are invincible', author: userId7, likedBy: [userId1, userId4, userId6]},
            {post_id: hemingwayPostId2, text: 'Such a powerful message — the journey and resilience matter more than the result.', author: userId6, likedBy: [userId1, userId4, userId10]},
            {post_id: hemingwayPostId2, text: 'This story always reminds me that true victory is in refusing to give up, no matter the outcome.', author: userId7, likedBy: [userId1, userId4]},     
        
            //Comments for Salvador Dali\
            {post_id: daliPostId1, text: 'Is that an anteater..? Breton would be proud.', author: userId3, likedBy: [userId5, userId10]},
            {post_id: daliPostId1, text: 'Average pet in Paris', author: userId6, likedBy: [userId5]},
            {post_id: daliPostId2, text: 'You aren\'t Hieronymus Bosch, dude.', author: userId3, likedBy: [userId5]},
            {post_id: daliPostId2, text: 'Magnificient', author: userId10, likedBy: [userId5, userId6]},
            
            //Comments for Grace Kelly
            {post_id: kellyPostId1, text: 'Quite literally, a princess.', author: userId10, likedBy: [userId7, userId8, userId9]},
            {post_id: kellyPostId1, text: 'Wow, where was my invite?', author: userId7, likedBy: [userId8, userId9]},
            {post_id: kellyPostId1, text: 'We miss you in Hollywood!', author: userId9, likedBy: [userId8, userId10]},

            //Comments for Audrey Hepburn
            {post_id: hepburnPostId1, text: 'Simply the best out there!', author: userId8, likedBy: [userId7, userId10]},
            {post_id: hepburnPostId1, text: 'Can\'t wait to see what you are working on!', author: userId11, likedBy: [userId10]},
            {post_id: hepburnPostId1, text: 'Reminds me of us on the set of Charade, remember?', author: userId9, likedBy: [userId8, userId10]},

            //Comments for Ildefons Cerdà
            {post_id: cerdaPostId1, text: 'I can\'t tell you how many years of my life I\'ve spent in Spain. I didn\'t go to Barcelona too much, though I was there briefly during the Spanish Civil War, let me tell you that was a hell of a time. Brilliant work, though I must say.', author: userId1, likedBy: [userId4, userId6]},
            {post_id: cerdaPostId1, text: 'Great work, Ildefons!', author: userId4, likedBy: [userId6]},
            {post_id: cerdaPostId2, text: 'Wow. Truly astonishing.', author: userId1, likedBy: [userId6]},  
        
            //Comments for Ray Charles
            {post_id: charlesPostId1, text: 'Talent out of this word, I\'m tellin\' you! I\'ll be there.', author: userId11, likedBy: [userId7, userId12]}, 
            {post_id: charlesPostId1, text: 'Bravo!', author: userId10, likedBy: [userId11, userId12]}, 

            //Comments for Edward Hopper
            {post_id: hopperPostId1, text: 'When I was shooting Rear Window, Alfred Hitchcock spoke very highly of your work, he loved to take inspiration from you for his works.', author: userId7, likedBy: [userId3, userId10]},
            {post_id: hopperPostId1, text: 'The Erik Satie of art!', author: userId10, likedBy: [userId3, userId7]},
            {post_id: hopperPostId1, text: 'Bro thinks he is a screen director...', author: userId5, likedBy: [userId3]},
            {post_id: hopperPostId2, text: 'Okayyyy, we get ittttt, you\'re MISERABLE!', author: userId5, likedBy: [userId3]},
            {post_id: hopperPostId2, text: 'Wow, could be a scene straight from a movie.', author: userId10, likedBy: [userId3, userId5]},

            //Comments for Cary Grant
            {post_id: grantPostId1, text: 'Hollywoods leading man! After me, of course.', author: userId7, likedBy: [userId8, userId9]},
            {post_id: grantPostId1, text: 'And you certainly have got it!', author: userId10, likedBy: [userId7, userId8, userId9]},
            {post_id: grantPostId1, text: 'Handsome!', author: userId8, likedBy: [userId9, userId10]},

            //Comments for Dean Martin 
            {post_id: martinPostId1, text: 'I\'m certain you\'re already a whole bottle of wine down!', author: userId12, likedBy: [userId11, userId7]},
            {post_id: martinPostId1, text: 'One of the best out there!', author: userId9, likedBy: [userId11, userId7]},

            //Comments for Jimmy Stewart
            {post_id: stewartPostId1, text: 'Respect the hell out of you, James. We all do.', author: userId1, likedBy: [userId7, userId8, userId9]},
            {post_id: stewartPostId1, text: 'Looking good in the uniform!', author: userId8, likedBy: [userId7, userId10]},
            {post_id: stewartPostId1, text: 'Major Stewart, respect!', author: userId9, likedBy: [userId7, userId8, userId9]},
        
            //Comments for Alexander Graham Bell
            {post_id: bellPostId1, text: 'For those who don\'t understand. I invented the telephone, I proposed that we use the word ahoy then Edison comes along and says "Oh, we should use hello." Hello??? I think you mean hullo which is an expression of surprise! That fool, Edison... Nothing but a credit hog and a self-promoter.', author: userId4, likedBy: [userId1, userId6]},
            {post_id: bellPostId1, text: 'I like you Alex but come on give it a rest, Ahoy didn\'t catch on. Just say hello!', author: userId1, likedBy: [userId6]},
            {post_id: bellPostId1, text: 'No offence but you sound like a loon...', author: userId6, likedBy: [userId1]},
            {post_id: bellPostId2, text: 'How you figured this out is beyond me... Ingenious.', author: userId1, likedBy: [userId4, userId6]},
            {post_id: bellPostId2, text: 'You think that\'s difficult? Haha', author: userId2, likedBy: []},
        ]
    


        await Comment.insertMany(comments);

        process.exit(0);    //exits the script successfully
        
    } catch (err) {
        console.error(err); //print the seeding error
        process.exit(1)
    }
}

seed();