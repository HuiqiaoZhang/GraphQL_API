export const typeDefs = `
    """
    Represents a Todo item in the database.
    """
    type Todo {
      "Unique identifier for the todo (UUID)"
      id: ID!
      "The title of the task"
      title: String!
      "Optional detailed description"
      description: String
      "Current status of the task (todo, doing, done)"
      state: String!
      "Optional due date for the task"
      dueDate: String
      "Task creation date and time"
      createdAt: String
      "Last update date and time"
      updatedAt: String
    }

    type Query {
      "Fetch all todos, optionally filtered by state"
      todos(state: String): [Todo]
      "Fetch a single todo by its ID"
      todo(id: ID!): Todo
    }

    type Mutation {
      "Create a new todo item"
      createTodo(title: String!, description: String, state: String, dueDate: String): Todo
      "Update an existing todo item"
      updateTodo(id: ID!, title: String, description: String, state: String): Todo
      "Delete a todo item"
      deleteTodo(id: ID!): Boolean
    }
`