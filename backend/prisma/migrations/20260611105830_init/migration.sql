BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000),
    [avatarUrl] NVARCHAR(1000),
    [provider] NVARCHAR(1000) NOT NULL CONSTRAINT [User_provider_df] DEFAULT 'google',
    [providerId] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [User_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email]),
    CONSTRAINT [User_provider_providerId_key] UNIQUE NONCLUSTERED ([provider],[providerId])
);

-- CreateTable
CREATE TABLE [dbo].[Habit] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000),
    [color] NVARCHAR(1000) NOT NULL CONSTRAINT [Habit_color_df] DEFAULT '#4f46e5',
    [archived] BIT NOT NULL CONSTRAINT [Habit_archived_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Habit_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Habit_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[HabitEntry] (
    [id] NVARCHAR(1000) NOT NULL,
    [habitId] NVARCHAR(1000) NOT NULL,
    [date] DATETIME2 NOT NULL,
    [completed] BIT NOT NULL CONSTRAINT [HabitEntry_completed_df] DEFAULT 1,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [HabitEntry_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [HabitEntry_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [HabitEntry_habitId_date_key] UNIQUE NONCLUSTERED ([habitId],[date])
);

-- CreateTable
CREATE TABLE [dbo].[Group] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [joinCode] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Group_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Group_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Group_joinCode_key] UNIQUE NONCLUSTERED ([joinCode])
);

-- CreateTable
CREATE TABLE [dbo].[GroupMember] (
    [id] NVARCHAR(1000) NOT NULL,
    [groupId] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [role] NVARCHAR(1000) NOT NULL CONSTRAINT [GroupMember_role_df] DEFAULT 'member',
    [joinedAt] DATETIME2 NOT NULL CONSTRAINT [GroupMember_joinedAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [GroupMember_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [GroupMember_groupId_userId_key] UNIQUE NONCLUSTERED ([groupId],[userId])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Habit_userId_idx] ON [dbo].[Habit]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [HabitEntry_habitId_idx] ON [dbo].[HabitEntry]([habitId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [GroupMember_userId_idx] ON [dbo].[GroupMember]([userId]);

-- AddForeignKey
ALTER TABLE [dbo].[Habit] ADD CONSTRAINT [Habit_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[HabitEntry] ADD CONSTRAINT [HabitEntry_habitId_fkey] FOREIGN KEY ([habitId]) REFERENCES [dbo].[Habit]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[GroupMember] ADD CONSTRAINT [GroupMember_groupId_fkey] FOREIGN KEY ([groupId]) REFERENCES [dbo].[Group]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[GroupMember] ADD CONSTRAINT [GroupMember_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
