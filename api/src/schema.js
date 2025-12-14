// GraphQL Schema (inlined for Cloudflare Workers compatibility)
import { createSchema as makeExecutableSchema } from 'graphql-yoga';

// GraphQL type definitions (inlined to avoid fs dependency)
const typeDefs = `#graphql
  type User {
    id: ID!
    githubId: String!
    username: String!
    email: String
    avatarUrl: String
    name: String
    createdAt: String!
    lastLogin: String!
  }

  type Retrospective {
    id: ID!
    title: String!
    creator: User!
    createdAt: String!
    completedAt: String
    updatedAt: String!
    status: RetroStatus!
    phase: Int!
    branch: String!
    prNumber: Int
    prUrl: String
    participants: [RetroParticipant!]!
    tickets: [Ticket!]!
    groups: [TicketGroup!]!
    actionItems: [ActionItem!]!
    settings: RetroSettings!
  }

  enum RetroStatus {
    ADDING_TICKETS
    GROUPING
    VOTING
    DISCUSSING
    COMPLETED
  }

  type RetroParticipant {
    name: String!
    githubId: Int
    type: ParticipantType!
    joinedAt: String!
  }

  enum ParticipantType {
    GITHUB
    GUEST
  }

  type Ticket {
    id: ID!
    author: String!
    authorGithubId: Int
    authorType: ParticipantType!
    category: TicketCategory!
    content: String!
    createdAt: String!
    updatedAt: String!
    groupId: ID
  }

  enum TicketCategory {
    START
    STOP
    CONTINUE
  }

  type TicketGroup {
    id: ID!
    name: String!
    createdBy: String!
    createdAt: String!
    tickets: [Ticket!]!
    votes: Int!
    comments: [Comment!]!
    actionItems: [ActionItem!]!
  }

  type Comment {
    author: String!
    authorGithubId: Int
    text: String!
    createdAt: String!
  }

  type ActionItem {
    id: ID!
    title: String!
    description: String
    assignee: String
    createdBy: String!
    createdAt: String!
    dueDate: String
    status: ActionItemStatus!
  }

  enum ActionItemStatus {
    OPEN
    COMPLETED
  }

  type Vote {
    targetId: ID!
    targetType: VoteTargetType!
    votes: Int!
    voters: [String!]!
  }

  enum VoteTargetType {
    GROUP
    TICKET
  }

  type RetroSettings {
    votesPerParticipant: Int!
    allowGuestUsers: Boolean!
    autoMergeOnClose: Boolean!
  }

  input CreateRetroInput {
    title: String
  }

  input AddTicketInput {
    retroId: ID!
    category: TicketCategory!
    content: String!
    guestName: String
  }

  input UpdateTicketInput {
    retroId: ID!
    ticketId: ID!
    content: String!
  }

  input CreateGroupInput {
    retroId: ID!
    name: String!
  }

  input UpdateGroupInput {
    retroId: ID!
    groupId: ID!
    name: String
    ticketIds: [ID!]
  }

  input VoteInput {
    retroId: ID!
    targetId: ID!
    targetType: VoteTargetType!
  }

  input AddCommentInput {
    retroId: ID!
    groupId: ID!
    text: String!
  }

  input CreateActionItemInput {
    retroId: ID!
    groupId: ID
    title: String!
    description: String
    assignee: String
    dueDate: String
  }

  type RetroResponse {
    success: Boolean!
    retro: Retrospective
    error: String
  }

  type TicketResponse {
    success: Boolean!
    ticket: Ticket
    error: String
  }

  type GroupResponse {
    success: Boolean!
    group: TicketGroup
    error: String
  }

  type VoteResponse {
    success: Boolean!
    vote: Vote
    error: String
  }

  type ActionItemResponse {
    success: Boolean!
    actionItem: ActionItem
    error: String
  }

  type AuthResponse {
    success: Boolean!
    token: String
    user: User
    error: String
  }

  type Query {
    me: User
    health: String!
    retrospectives: [Retrospective!]!
    retrospective(id: ID!): Retrospective
    activeRetrospectives: [Retrospective!]!
  }

  type Mutation {
    authenticateGitHub(code: String!): AuthResponse!
    createRetrospective(input: CreateRetroInput): RetroResponse!
    advancePhase(retroId: ID!): RetroResponse!
    closeRetrospective(retroId: ID!): RetroResponse!
    addTicket(input: AddTicketInput!): TicketResponse!
    updateTicket(input: UpdateTicketInput!): TicketResponse!
    deleteTicket(retroId: ID!, ticketId: ID!): RetroResponse!
    createGroup(input: CreateGroupInput!): GroupResponse!
    updateGroup(input: UpdateGroupInput!): GroupResponse!
    deleteGroup(retroId: ID!, groupId: ID!): RetroResponse!
    vote(input: VoteInput!): VoteResponse!
    unvote(input: VoteInput!): VoteResponse!
    addComment(input: AddCommentInput!): GroupResponse!
    createActionItem(input: CreateActionItemInput!): ActionItemResponse!
  }
`;

export function createSchema(resolvers) {
  return makeExecutableSchema({
    typeDefs,
    resolvers,
  });
}
