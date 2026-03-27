import User from "../models/user.model.js";
import Message from "../models/message.model.js";

export const  getUsersOfSidebar = async (req, res) => {
    try {
        const loggedUser = req.user._id;
        const filteredUsers = await User.find({
            _id: { $ne: loggedUser }
        })
        res.status(200).json({
            success: true,
            users: filteredUsers
        })
    } catch (error) {
        res.status(500).json({            
            success: false,
            message: "Failed to fetch users for sidebar",
            error: error.message
        })
    }
}


export const getMessages = async (req, res) => {
    try {
        const {userId:userToChatId} = req.params
        const myId = req.user._id;
        const message = await Message.find({
            $or: [
                { sender: myId, receiver: userToChatId },
                { sender: userToChatId, receiver: myId }
            ]
        })
        res.status(200).json({
            success: true,
            messages: message
        })
    } catch (error) {
        res.status(500).json({            
            success: false,
            message: "Failed to fetch messages",
            error: error.message
        })
    }
}


export const sendMessage = async (req, res) => {
    try {
        const {text,image} = req.body
        const {userId:receiverId} = req.params
        const myId = req.user._id;
        let imageUrl;
        if(image){
            // upload an base64 image to cloudinary and get the url
            const uploadResponse = await cloudinary.uploader.upload(image, {
                folder: "chat-app"
            })
            imageUrl = uploadResponse.secure_url
        }
        const newMessage = new Message({
            sender: myId,
            receiver: receiverId,
            text,
            image: imageUrl
        })
        await newMessage.save();

        // todo :- implement real time functionality using => socket.io

        res.status(201).json({
            success: true,
            message: newMessage
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to send message",
            error: error.message
        })

    }
}

