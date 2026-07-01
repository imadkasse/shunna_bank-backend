import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { TransactionsService } from '../services/transactions.service';
import { CreateTransactionDto } from '../dtos/create-transaction.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { Roles } from 'src/modules/auth/decorators/roles.decorator';
import { CustomerGuard } from 'src/modules/auth/guards/customer.guard';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';
import { SendDto } from '../dtos/send-transaction.dto';
import { TransactionStatus, TransactionType } from '@prisma/client';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  // maybe not used in app
  @Post()
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  create(@Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionsService.create(createTransactionDto);
  }
  
  @Get('me/:id')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  findMe(
    @Param() params: { id: string },
    @Query()
    query: {
      type?: TransactionType;
      status?: TransactionStatus;
      page?: string;
      take?: string;
    },
  ) {
    return this.transactionsService.findByAccountId(params.id, query);
  }

  @Get()
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findAll(@Query('account_id') accountId?: string) {
    return this.transactionsService.findAll(accountId);
  }

  @Get(':id')
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  findOne(@Param('id') id: string) {
    return this.transactionsService.findOne(id);
  }

  // send to another account
  @Post('send')
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  sendToAnotherAccount(@Body() body: SendDto, @Req() req: any) {
    return this.transactionsService.sendToAnotherAccount(body, req.user.id);
  }
}
