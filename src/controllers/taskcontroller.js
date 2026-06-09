const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const VALID_STATUSES = ['pending', 'in-progress', 'completed'];

const express = require('express'); 
const router = require('express').Router();

const createTask = async (req, res) => {
    const { title, description, status, category } = req.body;

    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Title is required' });
    }
    if (!description || description.trim() === '') {
        return res.status(400).json({ error: 'Description is required' });
    }
    if (!status || !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
    }
    if (!category || category.trim() === '') {
        return res.status(400).json({ error: 'Category is required' });
    }
    try {
        const task = await prisma.task.create ({
            data : {
                title : title.trim(),
                description : description.trim() || '',
                status: 'pending',
                category: category?.trim() || '',
                userId : req.userId
            }
        })
        return  res.status(201).json({ message: 'Task created successfully', task });
    } catch (error) {
        console.error("Prisma Error:", error);
        return res.status(500).json({ error: 'Failed to create task' });
    }
};


const getTasks = async (req, res) => {
    const { status, category } = req.query;

    if (status && !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'status must be one of: pending, in-progress, completed' });
    }

    const where = { userId: req.userId };

    if (status) where.status = status;
    if (category) where.category = category;

    try { 
        const tasks = await prisma.task.findMany({ 
            where,
            orderBy: { createdAt: 'desc' }
        });

        return res.status(200).json({ tasks, count: tasks.length });
    }  catch (err) {
        return res.status(500).json({ error: 'Failed to retrieve tasks' });
    }
    
};

const getTaskById = async (req, res) => {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
        return res.status(400).json({ error: 'Invalid task ID' });
    }

    try {
        const task = await prisma.task.findUnique({
            where: { id: taskId, userId: req.userId }
        });

        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }

        return res.status(200).json({ task });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to retrieve task' });
    }
};

const updateTask = async (req, res) => {
    const taskId = parseInt(req.params.id);
    const { title, description, status, category } = req.body;

    if (isNaN(taskId)) {
        return res.status(400).json({ error: 'Invalid task ID' });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'status must be one of: pending, in-progress, completed' });
    }

    try {
        const existing = await prisma.task.findUnique({
            where: { id: taskId, userId: req.userId }
        });

        if (!existing) {
            return res.status(404).json({ error: 'Task not found' });
        }

        const updatedTask = await prisma.task.update({
            where: { id: taskId, userId: req.userId },
            data: { title, description, status, category }
        });

        return res.status(200).json({ message: 'Task updated successfully', task: updatedTask });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to update task' });

    }
};

const deleteTask = async (req, res) => {
    const taskId = parseInt(req.params.id);

    if (isNaN(taskId)) {
        return res.status(400).json({ error: 'Invalid task ID' });
    }

    try {
        const existing = await prisma.task.findUnique({
            where: { id: taskId, userId: req.userId }
        });
        if (!existing) {
            return res.status(404).json({ error: 'Task not found' });
        }
        await prisma.task.delete({
            where: { id: taskId, userId: req.userId }
        });
        return res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to delete task' });

    }
};


module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask
};